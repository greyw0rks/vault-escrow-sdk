// @greyw0rks/vault-escrow/escrow
// Helpers for vaultstx-escrow (core single-escrow contract)

import { CONTRACTS } from './types.js';

const API_BASE = {
  mainnet: 'https://api.hiro.so',
  testnet: 'https://api.testnet.hiro.so',
};

/**
 * Get next escrow ID from core contract (read-only).
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<number|null>}
 */
export async function getNextId(network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.escrow;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-next-id`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: address, arguments: [] }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.result ? Number(clarityHexToUint(data.result)) : null;
}

/**
 * Build a create-escrow transaction payload.
 * @param {{ worker: string, resolver: string, amount: bigint }} params
 * @returns {object} params for makeContractCall
 */
export function buildCreateEscrow({ worker, resolver, amount }) {
  return {
    contractAddress: CONTRACTS.escrow.address,
    contractName:    CONTRACTS.escrow.name,
    functionName:    'create-escrow',
    functionArgs:    [worker, resolver, amount],
  };
}

/**
 * Build an add-milestone transaction payload.
 * @param {{ escrowId: number, label: string, amount: bigint }} params
 * @returns {object} params for makeContractCall
 */
export function buildAddMilestone({ escrowId, label, amount }) {
  return {
    contractAddress: CONTRACTS.escrow.address,
    contractName:    CONTRACTS.escrow.name,
    functionName:    'add-milestone',
    functionArgs:    [escrowId, label, amount],
  };
}

/**
 * Build an activate-escrow transaction payload.
 * @param {number} escrowId
 * @returns {object} params for makeContractCall
 */
export function buildActivateEscrow(escrowId) {
  return {
    contractAddress: CONTRACTS.escrow.address,
    contractName:    CONTRACTS.escrow.name,
    functionName:    'activate-escrow',
    functionArgs:    [escrowId],
  };
}

/**
 * Build a submit-milestone transaction payload (worker).
 * @param {number} escrowId
 * @param {number} index
 * @returns {object} params for makeContractCall
 */
export function buildSubmitMilestone(escrowId, index) {
  return {
    contractAddress: CONTRACTS.escrow.address,
    contractName:    CONTRACTS.escrow.name,
    functionName:    'submit-milestone',
    functionArgs:    [escrowId, index],
  };
}

/**
 * Build an approve-milestone transaction payload (client).
 * @param {number} escrowId
 * @param {number} index
 * @returns {object} params for makeContractCall
 */
export function buildApproveMilestone(escrowId, index) {
  return {
    contractAddress: CONTRACTS.escrow.address,
    contractName:    CONTRACTS.escrow.name,
    functionName:    'approve-milestone',
    functionArgs:    [escrowId, index],
  };
}

// ── Internal helpers ──────────────────────────────────────────────────────────

function clarityHexToUint(hex) {
  try {
    const buf = Buffer.from(hex.replace('0x', ''), 'hex');
    if (buf.length < 17) return 0n;
    let val = 0n;
    for (let i = 1; i <= 16; i++) val = (val << 8n) | BigInt(buf[i]);
    return val;
  } catch {
    return 0n;
  }
}
