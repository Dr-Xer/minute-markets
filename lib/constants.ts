// ============================================
// MINUTE MARKETS - GAME CONSTANTS
// ============================================

import { Asset, Market, Stake, DailyBonus, StreakMilestone } from '@/types';

// Assets available for trading
export const ASSETS: Asset[] = ['BTC', 'ETH', 'SOL'];

// Stake options
export const STAKES: Stake[] = [1, 5, 10, 25, 50, 100];
export const DEFAULT_STAKE: Stake = 5;

// Round timing (in milliseconds)
export const ROUND_DURATION = 5 * 60 * 1000;      // 5 minutes
export const BETTING_WINDOW = 4.5 * 60 * 1000;    // 4.5 minutes (betting open)
export const LOCK_PERIOD = 30 * 1000;             // 30 seconds (locked before resolution)

// Fee structure
export const PLATFORM_FEE = 0.03;  // 3% fee

// Market metadata
export const MARKETS: Record<Asset, Omit<Market, 'price' | 'change24h'>> = {
  BTC: {
    asset: 'BTC',
    name: 'Bitcoin',
    icon: '₿',
    color: '#f7931a',
  },
  ETH: {
    asset: 'ETH',
    name: 'Ethereum',
    icon: 'Ξ',
    color: '#627eea',
  },
  SOL: {
    asset: 'SOL',
    name: 'Solana',
    icon: '◎',
    color: '#14f195',
  },
};

// Initial prices (mock starting prices)
export const INITIAL_PRICES: Record<Asset, number> = {
  BTC: 97500,
  ETH: 3450,
  SOL: 195,
};

// Price volatility for mock price generation
export const PRICE_VOLATILITY: Record<Asset, number> = {
  BTC: 50,    // $50 standard deviation
  ETH: 5,     // $5 standard deviation
  SOL: 0.5,   // $0.50 standard deviation
};

// XP rewards
export const XP_PER_PREDICTION = 10;
export const XP_PER_WIN = 25;
export const XP_PER_LEVEL = 100;

// Streak milestones
export const STREAK_MILESTONES: StreakMilestone[] = [
  { count: 3, xpBonus: 50, badge: 'hot', label: 'Hot Streak!' },
  { count: 5, xpBonus: 100, badge: 'on_fire', label: 'On Fire!' },
  { count: 7, xpBonus: 150, badge: 'unstoppable', label: 'Unstoppable!' },
  { count: 10, xpBonus: 250, badge: 'legendary', label: 'LEGENDARY!' },
];

// Daily bonus schedule (7-day cycle)
export const DAILY_BONUS_SCHEDULE: DailyBonus[] = [
  { day: 1, amount: 10, xp: 25 },
  { day: 2, amount: 15, xp: 35 },
  { day: 3, amount: 25, xp: 50 },
  { day: 4, amount: 35, xp: 75 },
  { day: 5, amount: 50, xp: 100 },
  { day: 6, amount: 75, xp: 150 },
  { day: 7, amount: 100, xp: 200 },
];

// Initial balance for new users
export const INITIAL_BALANCE = 1000;

// Level fee discounts
export const LEVEL_FEE_DISCOUNTS: Record<number, number> = {
  10: 0.0275,  // 2.75% at level 10
  30: 0.025,   // 2.50% at level 30
  50: 0.0225,  // 2.25% at level 50
};

// Mock simulator settings
export const MOCK_BET_INTERVAL = 3000;  // Simulate bets every 3 seconds
export const MOCK_MIN_BETS = 3;
export const MOCK_MAX_BETS = 8;
export const MOCK_BET_AMOUNTS = [5, 10, 10, 25, 25, 25, 50, 100];

// Animation durations
export const ANIMATION_DURATION = {
  short: 150,
  medium: 300,
  long: 500,
};
