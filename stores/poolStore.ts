'use client';

import { create } from 'zustand';
import { Asset, Direction, Round, Bet, RoundResult } from '@/types';
import { ASSETS, ROUND_DURATION, BETTING_WINDOW, PLATFORM_FEE } from '@/lib/constants';
import { generateId } from '@/lib/utils';
import {
  calculatePotentialPayout,
  calculateSettledPayout,
  determineResult,
  getTotalPool,
} from '@/lib/poolMath';
import { getInitialPoolLiquidity } from '@/lib/mockSimulator';

interface PoolState {
  // Current rounds (one per asset)
  rounds: Record<Asset, Round>;

  // User's active bets
  activeBets: Bet[];

  // Bet history
  betHistory: Bet[];

  // Actions
  initializeRound: (asset: Asset, entryPrice: number) => void;
  placeBet: (
    asset: Asset,
    direction: Direction,
    amount: number,
    currentPrice: number
  ) => Bet | null;
  addSimulatedBets: (asset: Asset, upAmount: number, downAmount: number) => void;
  lockRound: (asset: Asset) => void;
  resolveRound: (asset: Asset, exitPrice: number) => {
    result: RoundResult;
    userBet: Bet | null;
    payout: number;
  } | null;

  // Bet management
  removeBet: (betId: string) => void;
  rollOverBet: (betId: string, currentPrice: number) => Bet | null;

  // Getters
  getRound: (asset: Asset) => Round;
  getUserBetForRound: (roundId: string) => Bet | null;
  canPlaceBet: (asset: Asset) => boolean;
}

// Create initial round state
function createRound(asset: Asset, entryPrice: number): Round {
  const now = Date.now();
  const { upPool, downPool } = getInitialPoolLiquidity();

  return {
    id: generateId(),
    asset,
    startTime: now,
    lockTime: now + BETTING_WINDOW,
    endTime: now + ROUND_DURATION,
    entryPrice,
    exitPrice: null,
    status: 'BETTING',
    result: null,
    upPool,
    downPool,
    upBetCount: Math.floor(upPool / 25), // Estimate initial bet count
    downBetCount: Math.floor(downPool / 25),
  };
}

// Initialize with placeholder rounds
const initialRounds: Record<Asset, Round> = {
  BTC: createRound('BTC', 97500),
  ETH: createRound('ETH', 3450),
  SOL: createRound('SOL', 195),
};

export const usePoolStore = create<PoolState>()((set, get) => ({
  rounds: initialRounds,
  activeBets: [],
  betHistory: [],

  initializeRound: (asset: Asset, entryPrice: number) => {
    set((state) => ({
      rounds: {
        ...state.rounds,
        [asset]: createRound(asset, entryPrice),
      },
    }));
  },

  placeBet: (
    asset: Asset,
    direction: Direction,
    amount: number,
    currentPrice: number
  ) => {
    const state = get();
    const round = state.rounds[asset];

    // Check if betting is still open
    if (round.status !== 'BETTING') return null;
    if (Date.now() >= round.lockTime) return null;

    // Check if user already has a bet for this round
    const existingBet = state.activeBets.find(b => b.roundId === round.id);
    if (existingBet) return null;

    // Calculate potential payout
    const totalPool = getTotalPool(round.upPool, round.downPool);
    const directionPool = direction === 'UP' ? round.upPool : round.downPool;
    const potentialPayout = calculatePotentialPayout(
      totalPool,
      directionPool,
      amount,
      PLATFORM_FEE
    );

    // Create bet
    const bet: Bet = {
      id: generateId(),
      roundId: round.id,
      asset,
      direction,
      amount,
      timestamp: Date.now(),
      potentialPayout,
      settled: false,
      result: null,
      payout: null,
    };

    // Update pool
    set((state) => {
      const updatedRound = { ...state.rounds[asset] };
      if (direction === 'UP') {
        updatedRound.upPool += amount;
        updatedRound.upBetCount += 1;
      } else {
        updatedRound.downPool += amount;
        updatedRound.downBetCount += 1;
      }

      return {
        rounds: {
          ...state.rounds,
          [asset]: updatedRound,
        },
        activeBets: [...state.activeBets, bet],
      };
    });

    return bet;
  },

  addSimulatedBets: (asset: Asset, upAmount: number, downAmount: number) => {
    set((state) => {
      const round = state.rounds[asset];
      if (round.status !== 'BETTING') return state;

      return {
        rounds: {
          ...state.rounds,
          [asset]: {
            ...round,
            upPool: round.upPool + upAmount,
            downPool: round.downPool + downAmount,
            upBetCount: round.upBetCount + Math.ceil(upAmount / 25),
            downBetCount: round.downBetCount + Math.ceil(downAmount / 25),
          },
        },
      };
    });
  },

  lockRound: (asset: Asset) => {
    set((state) => ({
      rounds: {
        ...state.rounds,
        [asset]: {
          ...state.rounds[asset],
          status: 'LOCKED',
        },
      },
    }));
  },

  resolveRound: (asset: Asset, exitPrice: number) => {
    const state = get();
    const round = state.rounds[asset];

    if (round.status === 'RESOLVED') return null;

    // Determine result
    const result = determineResult(round.entryPrice, exitPrice);

    // Find user's bet for this round
    const userBet = state.activeBets.find(b => b.roundId === round.id) || null;

    let payout = 0;
    let settledBet: Bet | null = null;

    if (userBet) {
      // Calculate actual payout
      const totalPool = getTotalPool(round.upPool, round.downPool);
      const winningPool = result === 'UP' ? round.upPool : round.downPool;

      const settlement = calculateSettledPayout(
        result,
        userBet.direction,
        totalPool,
        winningPool,
        userBet.amount,
        PLATFORM_FEE
      );

      payout = settlement.payout;

      settledBet = {
        ...userBet,
        settled: true,
        result: result === 'DOJI' ? 'DOJI' : settlement.won ? 'WIN' : 'LOSS',
        payout: settlement.payout,
      };
    }

    // Update state
    set((state) => ({
      rounds: {
        ...state.rounds,
        [asset]: {
          ...round,
          status: 'RESOLVED',
          exitPrice,
          result,
        },
      },
      activeBets: state.activeBets.filter(b => b.roundId !== round.id),
      betHistory: settledBet
        ? [settledBet, ...state.betHistory.slice(0, 49)]
        : state.betHistory,
    }));

    return { result, userBet: settledBet, payout };
  },

  removeBet: (betId: string) => {
    set((state) => ({
      activeBets: state.activeBets.filter(b => b.id !== betId),
    }));
  },

  rollOverBet: (betId: string, currentPrice: number) => {
    const state = get();
    const oldBet = state.activeBets.find(b => b.id === betId);
    if (!oldBet) return null;

    // Remove old bet
    set((state) => ({
      activeBets: state.activeBets.filter(b => b.id !== betId),
    }));

    // Initialize a new round for this asset
    get().initializeRound(oldBet.asset, currentPrice);

    // Place the same bet again
    return get().placeBet(oldBet.asset, oldBet.direction, oldBet.amount, currentPrice);
  },

  getRound: (asset: Asset) => {
    return get().rounds[asset];
  },

  getUserBetForRound: (roundId: string) => {
    return get().activeBets.find(b => b.roundId === roundId) || null;
  },

  canPlaceBet: (asset: Asset) => {
    const state = get();
    const round = state.rounds[asset];

    // Check if betting is open
    if (round.status !== 'BETTING') return false;
    if (Date.now() >= round.lockTime) return false;

    // Check if user already has a bet
    const existingBet = state.activeBets.find(b => b.roundId === round.id);
    return !existingBet;
  },
}));
