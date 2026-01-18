// ============================================
// MINUTE MARKETS - TYPE DEFINITIONS
// ============================================

// Core Types
export type Asset = 'BTC' | 'ETH' | 'SOL';
export type Direction = 'UP' | 'DOWN';
export type RoundStatus = 'BETTING' | 'LOCKED' | 'RESOLVED';
export type RoundResult = 'UP' | 'DOWN' | 'DOJI';
export type GamePhase = 'IDLE' | 'WATCHING' | 'RESULT';

// Stake amounts
export type Stake = 1 | 5 | 10 | 25 | 50 | 100;

// Market display info
export interface Market {
  asset: Asset;
  name: string;
  icon: string;
  color: string;
  price: number;
  change24h: number;
}

// Round (5-minute betting window)
export interface Round {
  id: string;
  asset: Asset;
  startTime: number;
  lockTime: number;      // 30 seconds before end
  endTime: number;
  entryPrice: number;
  exitPrice: number | null;
  status: RoundStatus;
  result: RoundResult | null;
  upPool: number;
  downPool: number;
  upBetCount: number;
  downBetCount: number;
}

// User's bet
export interface Bet {
  id: string;
  roundId: string;
  asset: Asset;
  direction: Direction;
  amount: number;
  timestamp: number;
  potentialPayout: number;
  settled: boolean;
  result: 'WIN' | 'LOSS' | 'DOJI' | null;
  payout: number | null;
}

// Recent win for live feed
export interface RecentWin {
  id: string;
  username: string;
  asset: Asset;
  direction: Direction;
  amount: number;
  payout: number;
  timestamp: number;
}

// User profile
export interface UserProfile {
  id: string;
  username: string;
  balance: number;
  createdAt: number;
}

// Engagement state
export interface EngagementState {
  xp: number;
  level: number;
  winStreak: number;
  maxWinStreak: number;
  dailyStreak: number;
  maxDailyStreak: number;
  lastLoginDate: string | null;
  dailyBonusClaimed: boolean;
  dailyBonusDay: number;
  totalPredictions: number;
  totalWins: number;
  totalLosses: number;
  totalDojiLosses: number;
}

// Daily bonus schedule
export interface DailyBonus {
  day: number;
  amount: number;
  xp: number;
}

// Streak milestone
export interface StreakMilestone {
  count: number;
  xpBonus: number;
  badge: string;
  label: string;
}

// Achievement toast
export interface Achievement {
  id: string;
  type: 'XP' | 'LEVEL_UP' | 'STREAK' | 'DAILY_BONUS';
  title: string;
  description: string;
  value?: number;
  timestamp: number;
}

// Price history point
export interface PricePoint {
  price: number;
  timestamp: number;
}
