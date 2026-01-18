// ============================================
// MINUTE MARKETS - POOL MATHEMATICS
// ============================================
// Pari-mutuel betting calculations

import { PLATFORM_FEE, LEVEL_FEE_DISCOUNTS } from './constants';
import { RoundResult } from '@/types';

/**
 * Get the effective fee rate based on user level
 */
export function getEffectiveFeeRate(level: number): number {
  if (level >= 50) return LEVEL_FEE_DISCOUNTS[50];
  if (level >= 30) return LEVEL_FEE_DISCOUNTS[30];
  if (level >= 10) return LEVEL_FEE_DISCOUNTS[10];
  return PLATFORM_FEE;
}

/**
 * Calculate the total pool size
 */
export function getTotalPool(upPool: number, downPool: number): number {
  return upPool + downPool;
}

/**
 * Calculate pool after fee deduction
 */
export function getPoolAfterFee(totalPool: number, feeRate: number = PLATFORM_FEE): number {
  return totalPool * (1 - feeRate);
}

/**
 * Calculate potential payout for a bet
 * Pari-mutuel formula: (Total Pool - Fee) * (Your Bet / Winning Pool)
 */
export function calculatePotentialPayout(
  totalPool: number,
  directionPool: number,
  betAmount: number,
  feeRate: number = PLATFORM_FEE
): number {
  if (directionPool === 0) return 0;

  // Your bet is added to the direction pool
  const newDirectionPool = directionPool + betAmount;
  const newTotalPool = totalPool + betAmount;
  const poolAfterFee = getPoolAfterFee(newTotalPool, feeRate);

  // Your share of the winning pool
  const poolShare = betAmount / newDirectionPool;

  return poolAfterFee * poolShare;
}

/**
 * Calculate the odds multiplier for display
 * Shows what multiplier you'd get if you bet on this direction
 */
export function calculateOdds(
  totalPool: number,
  directionPool: number,
  feeRate: number = PLATFORM_FEE
): number {
  if (directionPool === 0) return 0;

  const poolAfterFee = getPoolAfterFee(totalPool, feeRate);
  return poolAfterFee / directionPool;
}

/**
 * Calculate pool percentage
 */
export function calculatePoolPercentage(
  directionPool: number,
  totalPool: number
): number {
  if (totalPool === 0) return 50;
  return (directionPool / totalPool) * 100;
}

/**
 * Determine round result based on entry and exit prices
 */
export function determineResult(
  entryPrice: number,
  exitPrice: number
): RoundResult {
  if (exitPrice > entryPrice) return 'UP';
  if (exitPrice < entryPrice) return 'DOWN';
  return 'DOJI'; // Exact same price = house wins
}

/**
 * Calculate actual payout for a settled bet
 */
export function calculateSettledPayout(
  result: RoundResult,
  betDirection: 'UP' | 'DOWN',
  totalPool: number,
  winningPool: number,
  betAmount: number,
  feeRate: number = PLATFORM_FEE
): { won: boolean; payout: number } {
  // DOJI = house wins everything
  if (result === 'DOJI') {
    return { won: false, payout: 0 };
  }

  // Check if user won
  const won = result === betDirection;

  if (!won) {
    return { won: false, payout: 0 };
  }

  // Calculate payout
  const poolAfterFee = getPoolAfterFee(totalPool, feeRate);
  const poolShare = betAmount / winningPool;
  const payout = poolAfterFee * poolShare;

  return { won: true, payout };
}

/**
 * Calculate the fee amount for a round
 */
export function calculateFeeAmount(totalPool: number, feeRate: number = PLATFORM_FEE): number {
  return totalPool * feeRate;
}

/**
 * Format odds for display (e.g., "1.85x" or "Better odds!")
 */
export function formatOddsDisplay(
  upPool: number,
  downPool: number,
  direction: 'UP' | 'DOWN',
  feeRate: number = PLATFORM_FEE
): { multiplier: string; isBetterOdds: boolean } {
  const totalPool = getTotalPool(upPool, downPool);
  const directionPool = direction === 'UP' ? upPool : downPool;
  const oppositePool = direction === 'UP' ? downPool : upPool;

  if (totalPool === 0) {
    return { multiplier: '1.94x', isBetterOdds: false };
  }

  const odds = calculateOdds(totalPool, directionPool, feeRate);
  const isBetterOdds = directionPool < oppositePool;

  return {
    multiplier: `${odds.toFixed(2)}x`,
    isBetterOdds,
  };
}
