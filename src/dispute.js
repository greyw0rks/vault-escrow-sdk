// @greyw0rks/vault-escrow/dispute
// Helpers for vaultstx-dispute contract

import { CONTRACTS, DISPUTE_STATES } from './types.js';

const API_BASE = {
  mainnet: 'https://api.hiro.so',
  testnet: 'https://api.testnet.hiro.so',
};

/**
 * Get a dispute by ID (read-only).
 * @param {number} disputeId
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<object|null>}
 */
export async function getDispute(disputeId, network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.dispute;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-dispute`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: address,
        arguments: [`0x${numberToUintCV(disputeId)}`],
      }),
    }
  );
  if (!res.ok) return null;
  const data = await res.json();
  return data.result ? { raw: data.result } : null;
}

/**
 * Get the dispute ID for an escrow (read-only).
 * @param {number} escrowId
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<number|null>}
 */
export async function getDisputeByEscrow(escrowId, network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.dispute;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-dispute-by-escrow`,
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
  return data.result ? Number(clarityHexToUint(data.result)) : null;
}

/**
 * Check if an escrow has an open dispute (read-only).
 * @param {number} escrowId
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<boolean>}
 */
export async function hasOpenDispute(escrowId, network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.dispute;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/has-open-dispute`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        sender: address,
        arguments: [`0x${numberToUintCV(escrowId)}`],
      }),
    }
  );
  if (!res.ok) return false;
  const data = await res.json();
  return data.result === '0x03'; // Clarity true
}

/**
 * Get total number of disputes (read-only).
 * @param {'mainnet'|'testnet'} [network='mainnet']
 * @returns {Promise<number>}
 */
export async function getTotalDisputes(network = 'mainnet') {
  const base = API_BASE[network];
  const { address, name } = CONTRACTS.dispute;
  const res = await fetch(
    `${base}/v2/contracts/call-read/${address}/${name}/get-total-disputes`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: address, arguments: [] }),
    }
  );
  if (!res.ok) return 0;
  const data = await res.json();
  return data.result ? Number(clarityHexToUint(data.result)) : 0;
}

/**
 * Build an open-dispute transaction payload.
 * @param {{ escrowId, client, provider, disputedAmount, clientClaim, providerClaim, reason }} params
 * @returns {object} params for makeContractCall
 */
export function buildOpenDispute({ escrowId, client, provider, disputedAmount, clientClaim, providerClaim, reason }) {
  if (clientClaim + providerClaim !== disputedAmount) {
    throw new Error('clientClaim + providerClaim must equal disputedAmount');
  }
  return {
    contractAddress: CONTRACTS.dispute.address,
    contractName:    CONTRACTS.dispute.name,
    functionName:    'open-dispute',
    functionArgs:    [escrowId, client, provider, disputedAmount, clientClaim, providerClaim, reason],
  };
}

/**
 * Build a resolve-dispute transaction payload (arbitrator only).
 * @param {{ disputeId, clientAward, providerAward, notes }} params
 * @returns {object} params for makeContractCall
 */
export function buildResolveDispute({ disputeId, clientAward, providerAward, notes }) {
  return {
    contractAddress: CONTRACTS.dispute.address,
    contractName:    CONTRACTS.dispute.name,
    functionName:    'resolve-dispute',
    functionArgs:    [disputeId, clientAward, providerAward, notes],
  };
}

/**
 * Build a withdraw-dispute transaction payload (opener only).
 * @param {number} disputeId
 * @returns {object} params for makeContractCall
 */
export function buildWithdrawDispute(disputeId) {
  return {
    contractAddress: CONTRACTS.dispute.address,
    contractName:    CONTRACTS.dispute.name,
    functionName:    'withdraw-dispute',
    functionArgs:    [disputeId],
  };
}

export { DISPUTE_STATES };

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
