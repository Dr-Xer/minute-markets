'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';
import { useRound } from '@/hooks/useRound';
import { useMockPrice } from '@/hooks/useMockPrice';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { LiveChart } from './LiveChart';
import { ResultOverlay } from './ResultOverlay';
import { formatUSD, formatPrice, formatTimeRemaining, triggerHaptic, cn } from '@/lib/utils';
import { calculatePotentialPayout, getTotalPool } from '@/lib/poolMath';
import { STAKES, DEFAULT_STAKE, ROUND_DURATION } from '@/lib/constants';
import { Stake } from '@/types';

export function GameScreen() {
  const selectedAsset = useGameStore((s) => s.selectedAsset);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const balance = useUserStore((s) => s.profile.balance);
  const [stake, setStake] = useState<Stake>(DEFAULT_STAKE);

  const { price, previousPrice, change24h } = useMockPrice(selectedAsset);
  const {
    round,
    timeRemaining,
    bettingTimeRemaining,
    isLocked,
    isResolved,
    userBet,
    canPlaceBet,
    priceHistory,
    placeBet,
    startNextRound,
  } = useRound(selectedAsset);

  // Auto start next round after result
  useEffect(() => {
    if (isResolved) {
      const timer = setTimeout(() => {
        startNextRound();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isResolved, startNextRound]);

  // Calculate potential payouts
  const totalPool = getTotalPool(round.upPool, round.downPool);
  const upPayout = calculatePotentialPayout(totalPool, round.upPool, stake);
  const downPayout = calculatePotentialPayout(totalPool, round.downPool, stake);
  const insufficientBalance = balance < stake;
  const canBet = canPlaceBet && !insufficientBalance && !userBet;

  // Price change calculations
  const priceDiff = userBet ? price - round.entryPrice : 0;
  const priceChangePercent = userBet ? (priceDiff / round.entryPrice) * 100 : 0;
  const isWinning = userBet
    ? (userBet.direction === 'UP' && priceDiff > 0) ||
      (userBet.direction === 'DOWN' && priceDiff < 0)
    : false;

  const handlePlaceBet = (direction: 'UP' | 'DOWN') => {
    triggerHaptic('heavy');
    placeBet(direction, stake);
  };

  return (
    <Card variant="glass" className="relative flex-1 flex flex-col overflow-hidden">
      {/* Compact Header: Price + Timer inline */}
      <div className="flex items-center justify-between px-3 py-2 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold">${formatPrice(price)}</span>
          <span className="text-xs text-muted">{selectedAsset}</span>
          <span
            className={cn(
              'text-xs font-medium',
              change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'
            )}
          >
            {change24h >= 0 ? '+' : ''}{change24h.toFixed(2)}%
          </span>
        </div>
        <div className="flex items-center gap-1 text-amber-400">
          <Clock className="w-3.5 h-3.5" />
          <span className="font-mono font-bold text-sm">
            {formatTimeRemaining((userBet ? timeRemaining : bettingTimeRemaining) * 1000)}
          </span>
        </div>
      </div>

      {/* Chart Area - Main Focus */}
      <div className="flex-1 min-h-0 p-1">
        <LiveChart
          priceHistory={priceHistory}
          entryPrice={userBet ? round.entryPrice : price}
          direction={userBet?.direction || 'UP'}
          className="h-full"
        />
      </div>

      {/* Active Bet Status Bar */}
      <AnimatePresence>
        {userBet && !isResolved && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div
              className={cn(
                'flex items-center justify-between px-3 py-2 border-t',
                isWinning
                  ? 'bg-emerald-500/10 border-emerald-500/20'
                  : 'bg-rose-500/10 border-rose-500/20'
              )}
            >
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'text-xs font-bold px-1.5 py-0.5 rounded',
                    userBet.direction === 'UP'
                      ? 'bg-emerald-500/20 text-emerald-400'
                      : 'bg-rose-500/20 text-rose-400'
                  )}
                >
                  {userBet.direction === 'UP' ? '↑' : '↓'} {userBet.direction}
                </span>
                <span className="text-xs text-muted">
                  Entry: ${formatPrice(round.entryPrice)}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span
                  className={cn(
                    'text-sm font-bold',
                    isWinning ? 'text-emerald-400' : 'text-rose-400'
                  )}
                >
                  {priceDiff >= 0 ? '+' : ''}{priceChangePercent.toFixed(2)}%
                </span>
                <span className="text-xs text-muted">
                  → {formatUSD(userBet.potentialPayout)}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Betting Controls */}
      <div className="px-3 py-3 border-t border-white/5 bg-white/[0.02]">
        {/* Stake + Pool in one row */}
        <div className="flex items-center justify-between mb-2">
          <ChipSelector
            options={STAKES}
            value={stake}
            onChange={(v) => setStake(v as Stake)}
            formatLabel={(v) => `$${v}`}
            disabled={!!userBet || isLocked}
          />
          <div className="flex gap-2 text-xs">
            <span className="text-emerald-400">{formatUSD(round.upPool)} ↑</span>
            <span className="text-muted">|</span>
            <span className="text-rose-400">{formatUSD(round.downPool)} ↓</span>
          </div>
        </div>

        {/* Betting Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="up"
            size="lg"
            disabled={!canBet}
            onClick={() => handlePlaceBet('UP')}
            className="flex-col py-2.5"
          >
            <TrendingUp className="w-5 h-5 mb-0.5" />
            <span className="font-bold text-sm">HIGHER</span>
            <span className="text-[10px] opacity-70">Win {formatUSD(upPayout)}</span>
          </Button>

          <Button
            variant="down"
            size="lg"
            disabled={!canBet}
            onClick={() => handlePlaceBet('DOWN')}
            className="flex-col py-2.5"
          >
            <TrendingDown className="w-5 h-5 mb-0.5" />
            <span className="font-bold text-sm">LOWER</span>
            <span className="text-[10px] opacity-70">Win {formatUSD(downPayout)}</span>
          </Button>
        </div>

        {/* Compact Status Messages */}
        {insufficientBalance && !userBet && (
          <p className="text-center text-rose-400 text-xs mt-2">Insufficient balance</p>
        )}
        {isLocked && !userBet && (
          <p className="text-center text-amber-400 text-xs mt-2">
            Betting closed. Next round soon...
          </p>
        )}
      </div>

      {/* Result Overlay */}
      <AnimatePresence>
        {gamePhase === 'RESULT' && isResolved && (
          <ResultOverlay
            round={round}
            userBet={userBet}
            onPlayAgain={startNextRound}
          />
        )}
      </AnimatePresence>
    </Card>
  );
}
