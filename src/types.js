// @greyw0rks/vault-escrow — shared types and constants

export const DEPLOYER = 'SP1SY1E599GN04XRD2DQBKV7E62HYBJR2CT9S5QKK';

export const CONTRACTS = {
  escrow:  { address: DEPLOYER, name: 'vaultstx-escrow' },
  factory: { address: DEPLOYER, name: 'vaultstx-factory' },
  dispute: { address: DEPLOYER, name: 'vaultstx-dispute' },
};

export const ESCROW_STATES = {
  ACTIVE:    1,
  COMPLETED: 2,
  CANCELLED: 3,
  DISPUTED:  4,
};

export const DISPUTE_STATES = {
  OPEN:      1,
  RESOLVED:  2,
  WITHDRAWN: 3,
};

export const FACTORY_LIMITS = {
  MAX_MILESTONES:     10,
  MAX_ESCROWS_PER_USER: 50,
};

export const ERROR_CODES = {
  factory: {
    100: 'ERR_NOT_AUTHORIZED',
    101: 'ERR_INVALID_AMOUNT',
    102: 'ERR_INVALID_MILESTONE',
    103: 'ERR_ESCROW_NOT_FOUND',
    104: 'ERR_WRONG_STATE',
    105: 'ERR_NOT_PARTICIPANT',
    106: 'ERR_MILESTONE_COMPLETE',
    107: 'ERR_INSUFFICIENT_FUNDS',
    108: 'ERR_MAX_ESCROWS',
  },
  dispute: {
    100: 'ERR_NOT_AUTHORIZED',
    101: 'ERR_DISPUTE_NOT_FOUND',
    102: 'ERR_ALREADY_DISPUTED',
    103: 'ERR_WRONG_STATE',
    104: 'ERR_NOT_PARTICIPANT',
    105: 'ERR_INVALID_SPLIT',
    106: 'ERR_NOT_ARBITRATOR',
    107: 'ERR_ALREADY_RESOLVED',
    108: 'ERR_INVALID_AMOUNT',
  },
};
