// @greyw0rks/vault-escrow/factory
// Helpers for vaultstx-factory contract

import { CONTRACTS, FACTORY_LIMITS } from './types.js';

const API_BASE = {
  mainnet: 'https://api.hiro.so',
  testnet: 'https://api.testnet.hiro.so',
};

/**
 * Get an escrow by ID (read-only).
 * @param {number} escrowId
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<object|null>}
 */
export async function getEscrow(escrowId, network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.factory;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-escrow`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: address,
        arguments: [`0x${numberToUintCV(escrowId)}`],
      }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.result ? { raw: data.result } : null;
}

/**
 * Get a milestone by escrow ID and index (read-only).
 * @param {number} escrowId
 * @param {number} index
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<object|null>}
 */
export async function getMilestone(escrowId, index, network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.factory;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-milestone`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: address,
        arguments: [
          `0x${numberToUintCV(escrowId)}`,
          `0x${numberToUintCV(index)}`,
        ],
      }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.result ? { raw: data.result } : null;
}

/**
 * Get STX balance locked in an escrow (read-only).
 * @param {number} escrowId
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<bigint>}
 */
export async function getEscrowBalance(escrowId, network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.factory;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-escrow-balance`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: address,
        arguments: [`0x${numberToUintCV(escrowId)}`],
      }),
    }
  );
  if (!res.ok) return 0n;
  const data = await res.json();
  return data.result ? clarityHexToUint(data.result) : 0n;
}

/**
 * Get total STX volume ever escrowed (read-only).
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<bigint>}
 */
export async function getTotalVolume(network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.factory;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-total-volume`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: address, arguments: [] }),
    }
  );
  if (!res.ok) return 0n;
  const data = await res.json();
  return data.result ? clarityHexToUint(data.result) : 0n;
}

/**
 * Get the next escrow ID (read-only).
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<number|null>}
 */
export async function getNextEscrowId(network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.factory;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-next-escrow-id`,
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
 * @param {{ provider: string, totalAmount: bigint, numMilestones: number, description: string }} params
 * @returns {object} params for makeContractCall
 */
export function buildCreateEscrow({ provider, totalAmount, numMilestones, description }) {
  if (numMilestones < 1 || numMilestones > FACTORY_LIMITS.MAX_MILESTONES) {
    throw new Error(`numMilestones must be 1-${FACTORY_LIMITS.MAX_MILESTONES}`);
  }
  return {
    contractAddress: CONTRACTS.factory.address,
    contractName:    CONTRACTS.factory.name,
    functionName:    'create-escrow',
    functionArgs:    [provider, totalAmount, numMilestones, description],
  };
}

/**
 * Build a set-milestone transaction payload.
 * @param {{ escrowId: number, index: number, amount: bigint, description: string }} params
 * @returns {object} params for makeContractCall
 */
export function buildSetMilestone({ escrowId, index, amount, description }) {
  return {
    contractAddress: CONTRACTS.factory.address,
    contractName:    CONTRACTS.factory.name,
    functionName:    'set-milestone',
    functionArgs:    [escrowId, index, amount, description],
  };
}

/**
 * Build an approve-milestone transaction payload.
 * @param {number} escrowId
 * @param {number} index
 * @returns {object} params for makeContractCall
 */
export function buildApproveMilestone(escrowId, index) {
  return {
    contractAddress: CONTRACTS.factory.address,
    contractName:    CONTRACTS.factory.name,
    functionName:    'approve-milestone',
    functionArgs:    [escrowId, index],
  };
}

/**
 * Build a release-milestone transaction payload.
 * @param {number} escrowId
 * @param {number} index
 * @returns {object} params for makeContractCall
 */
export function buildReleaseMilestone(escrowId, index) {
  return {
    contractAddress: CONTRACTS.factory.address,
    contractName:    CONTRACTS.factory.name,
    functionName:    'release-milestone',
    functionArgs:    [escrowId, index],
  };
}

/**
 * Build a cancel-escrow transaction payload.
 * @param {number} escrowId
 * @returns {object} params for makeContractCall
 */
export function buildCancelEscrow(escrowId) {
  return {
    contractAddress: CONTRACTS.factory.address,
    contractName:    CONTRACTS.factory.name,
    functionName:    'cancel-escrow',
    functionArgs:    [escrowId],
  };
}

export { FACTORY_LIMITS };

// ── Internal helpers ──────────────────────────────────────────────────────────

function numberToUintCV(n) {
  const buf = Buffer.alloc(17);
  buf[0] = 0x01;
  let big = BigInt(n);
  for (let i = 16; i >= 1; i--) {
    buf[i] = Number(big & 0xffn);
    big >>= 8n;
  }
  return buf.toString('hex');
}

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
