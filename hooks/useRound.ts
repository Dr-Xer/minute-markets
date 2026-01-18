'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Asset, Direction, Round, Bet, RoundResult } from '@/types';
import { ROUND_DURATION, BETTING_WINDOW, XP_PER_PREDICTION } from '@/lib/constants';
import { usePoolStore } from '@/stores/poolStore';
import { useUserStore } from '@/stores/userStore';
import { useEngagementStore } from '@/stores/engagementStore';
import { useGameStore } from '@/stores/gameStore';
import { useMockPrice } from './useMockPrice';
import { simulatePoolActivity, generateFakeWin } from '@/lib/mockSimulator';
import { triggerHaptic } from '@/lib/utils';

interface UseRoundReturn {
  // Round state
  round: Round;
  timeRemaining: number;
  bettingTimeRemaining: number;
  isLocked: boolean;
  isResolved: boolean;

  // User's bet
  userBet: Bet | null;
  canPlaceBet: boolean;

  // Price
  price: number;
  priceHistory: number[];

  // Actions
  placeBet: (direction: Direction, amount: number) => boolean;
  startNextRound: () => void;
}

export function useRound(asset: Asset): UseRoundReturn {
  const { price, getPrice } = useMockPrice(asset);
  const [priceHistory, setPriceHistory] = useState<number[]>([price]);
  const [timeRemaining, setTimeRemaining] = useState(ROUND_DURATION / 1000);
  const [bettingTimeRemaining, setBettingTimeRemaining] = useState(BETTING_WINDOW / 1000);

  // Stores
  const poolStore = usePoolStore();
  const userStore = useUserStore();
  const engagementStore = useEngagementStore();
  const gameStore = useGameStore();

  // Refs for timers
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const simulationRef = useRef<NodeJS.Timeout | null>(null);

  // Get current round
  const round = poolStore.rounds[asset];
  const userBet = poolStore.getUserBetForRound(round.id);
  const canPlaceBet = poolStore.canPlaceBet(asset) && userStore.profile.balance > 0;

  // Derived state
  const isLocked = round.status === 'LOCKED';
  const isResolved = round.status === 'RESOLVED';

  // Track price history
  useEffect(() => {
    setPriceHistory((prev) => {
      const updated = [...prev, price];
      return updated.slice(-120); // Keep last 120 prices
    });
  }, [price]);

  // Main timer effect
  useEffect(() => {
    if (isResolved) return;

    const updateTime = () => {
      const now = Date.now();
      const remaining = Math.max(0, (round.endTime - now) / 1000);
      const bettingRemaining = Math.max(0, (round.lockTime - now) / 1000);

      setTimeRemaining(remaining);
      setBettingTimeRemaining(bettingRemaining);

      // Auto-lock when betting time ends
      if (bettingRemaining <= 0 && round.status === 'BETTING') {
        poolStore.lockRound(asset);
      }

      // Auto-resolve when round ends
      if (remaining <= 0 && round.status === 'LOCKED') {
        const exitPrice = getPrice();
        const result = poolStore.resolveRound(asset, exitPrice);

        if (result) {
          // Handle user's result
          if (result.userBet) {
            if (result.userBet.result === 'WIN') {
              userStore.addBalance(result.payout);
              engagementStore.recordWin();
              gameStore.addRecentWin({
                id: result.userBet.id,
                username: userStore.profile.username,
                asset,
                direction: result.userBet.direction,
                amount: result.userBet.amount,
                payout: result.payout,
                timestamp: Date.now(),
              });
              triggerHaptic('heavy');
            } else if (result.userBet.result === 'DOJI') {
              engagementStore.recordDoji();
              triggerHaptic('medium');
            } else {
              engagementStore.recordLoss();
              triggerHaptic('medium');
            }
          }

          // Set game phase to RESULT
          gameStore.setGamePhase('RESULT');
        }
      }
    };

    // Update immediately
    updateTime();

    // Then update every 100ms
    timerRef.current = setInterval(updateTime, 100);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [asset, round.id, round.status, round.endTime, round.lockTime, isResolved, getPrice]);

  // Simulate other users betting
  useEffect(() => {
    if (round.status !== 'BETTING') return;

    const simulateBets = () => {
      const { upBets, downBets } = simulatePoolActivity(
        priceHistory,
        bettingTimeRemaining,
        BETTING_WINDOW / 1000
      );
      poolStore.addSimulatedBets(asset, upBets, downBets);

      // Occasionally add fake wins to feed
      if (Math.random() < 0.3) {
        gameStore.addRecentWin(generateFakeWin());
      }
    };

    // Simulate every 3-5 seconds
    const interval = 3000 + Math.random() * 2000;
    simulationRef.current = setInterval(simulateBets, interval);

    return () => {
      if (simulationRef.current) {
        clearInterval(simulationRef.current);
      }
    };
  }, [asset, round.status, round.id, priceHistory, bettingTimeRemaining]);

  // Place bet action
  const placeBet = useCallback(
    (direction: Direction, amount: number): boolean => {
      if (!canPlaceBet) return false;
      if (userStore.profile.balance < amount) return false;

      // Deduct balance
      const success = userStore.deductBalance(amount);
      if (!success) return false;

      // Place bet in pool
      const bet = poolStore.placeBet(asset, direction, amount, price);
      if (!bet) {
        // Refund if bet failed
        userStore.addBalance(amount);
        return false;
      }

      // Award XP for placing prediction
      engagementStore.addXP(XP_PER_PREDICTION, 'Prediction placed');

      // Update game phase
      gameStore.setGamePhase('WATCHING');

      // Haptic feedback
      triggerHaptic('medium');

      return true;
    },
    [asset, canPlaceBet, price, userStore, poolStore, engagementStore, gameStore]
  );

  // Start next round
  const startNextRound = useCallback(() => {
    poolStore.initializeRound(asset, getPrice());
    gameStore.setGamePhase('IDLE');
  }, [asset, getPrice, poolStore, gameStore]);

  return {
    round,
    timeRemaining,
    bettingTimeRemaining,
    isLocked,
    isResolved,
    userBet,
    canPlaceBet,
    price,
    priceHistory,
    placeBet,
    startNextRound,
  };
}
