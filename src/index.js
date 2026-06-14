// @greyw0rks/vault-escrow
// SDK for VaultSTX trustless milestone escrow on Stacks

export * from './types.js';

export { getNextId, buildCreateEscrow as buildCoreCreateEscrow,
         buildAddMilestone, buildActivateEscrow,
         buildSubmitMilestone, buildApproveMilestone as buildCoreApproveMilestone } from './escrow.js';

export { getEscrow, getMilestone, getEscrowBalance, getTotalVolume, getNextEscrowId,
         buildCreateEscrow, buildSetMilestone, buildApproveMilestone,
         buildReleaseMilestone, buildCancelEscrow, FACTORY_LIMITS } from './factory.js';

export { getDispute, getDisputeByEscrow, hasOpenDispute, getTotalDisputes,
         buildOpenDispute, buildResolveDispute, buildWithdrawDispute,
         DISPUTE_STATES } from './dispute.js';

export const VERSION = '1.0.0';
export const PACKAGE = '@greyw0rks/vault-escrow';
