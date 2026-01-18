// ============================================
// MINUTE MARKETS - MOCK SIMULATOR
// ============================================
// Simulates other users betting to create realistic pools

import { Asset, Direction, RecentWin } from '@/types';
import { MOCK_BET_AMOUNTS } from '@/lib/constants';
import { generateId } from '@/lib/utils';

/**
 * Simulates pool activity from other users
 * Returns the amount to add to each pool
 */
export function simulatePoolActivity(
  priceHistory: number[],
  timeRemaining: number,
  totalRoundTime: number
): { upBets: number; downBets: number; betCount: number } {
  // More activity early in the round, less near the end
  const timeProgress = 1 - timeRemaining / totalRoundTime;
  const activityMultiplier = timeProgress < 0.7 ? 1 : 0.5;

  // Simulate 2-6 bets
  const numBets = Math.floor(Math.random() * 5 * activityMultiplier) + 2;

  // Calculate trend from recent price history
  const trend = calculateTrend(priceHistory);

  let upBets = 0;
  let downBets = 0;

  for (let i = 0; i < numBets; i++) {
    const amount = getRandomBetAmount();

    // Direction biased by trend (60-40 split towards trend direction)
    const upProbability = 0.5 + trend * 0.1;
    const isUp = Math.random() < upProbability;

    if (isUp) {
      upBets += amount;
    } else {
      downBets += amount;
    }
  }

  return { upBets, downBets, betCount: numBets };
}

/**
 * Calculate price trend from history
 * Returns -1 to 1 (negative = downtrend, positive = uptrend)
 */
function calculateTrend(priceHistory: number[]): number {
  if (priceHistory.length < 3) return 0;

  const recent = priceHistory.slice(-5);
  if (recent.length < 2) return 0;

  const firstPrice = recent[0];
  const lastPrice = recent[recent.length - 1];
  const change = (lastPrice - firstPrice) / firstPrice;

  // Normalize to -1 to 1 range
  return Math.max(-1, Math.min(1, change * 50));
}

/**
 * Get a random bet amount from the weighted distribution
 */
function getRandomBetAmount(): number {
  return MOCK_BET_AMOUNTS[Math.floor(Math.random() * MOCK_BET_AMOUNTS.length)];
}

/**
 * Generate a fake recent win for the live feed
 */
export function generateFakeWin(): RecentWin {
  const usernames = [
    'CryptoKing', 'LuckyLucy', 'MoonShot', 'DiamondHands',
    'BTCWhale', 'TraderJoe', 'DeFiDan', 'SolanaSteve',
    'ETHElla', 'Hodler420', 'BullRunner', 'ChartMaster',
  ];

  const assets: Asset[] = ['BTC', 'ETH', 'SOL'];
  const directions: Direction[] = ['UP', 'DOWN'];

  const stake = getRandomBetAmount();
  const multiplier = 1.5 + Math.random() * 1.5; // 1.5x to 3x
  const payout = Math.round(stake * multiplier * 100) / 100;

  return {
    id: generateId(),
    username: usernames[Math.floor(Math.random() * usernames.length)],
    asset: assets[Math.floor(Math.random() * assets.length)],
    direction: directions[Math.floor(Math.random() * directions.length)],
    amount: stake,
    payout,
    timestamp: Date.now(),
  };
}

/**
 * Initialize a pool with some starting liquidity
 * This prevents empty pools at round start
 */
export function getInitialPoolLiquidity(): { upPool: number; downPool: number } {
  // Start with $200-$500 in each pool
  const baseAmount = 200 + Math.random() * 300;
  const skew = 0.8 + Math.random() * 0.4; // 0.8 to 1.2

  return {
    upPool: Math.round(baseAmount * skew),
    downPool: Math.round(baseAmount / skew),
  };
}
