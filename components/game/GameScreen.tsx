'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';
import { useRound } from '@/hooks/useRound';
import { useMockPrice } from '@/hooks/useMockPrice';
import { Card } from '@/components/ui/Card';
import { PriceDisplay } from './PriceDisplay';
import { PoolDisplay } from './PoolDisplay';
import { BettingPanel } from './BettingPanel';
import { CountdownOverlay } from './CountdownOverlay';
import { ResultOverlay } from './ResultOverlay';

export function GameScreen() {
  const selectedAsset = useGameStore((s) => s.selectedAsset);
  const gamePhase = useGameStore((s) => s.gamePhase);
  const balance = useUserStore((s) => s.profile.balance);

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

  // Initialize round on mount if needed
  useEffect(() => {
    if (isResolved) {
      // Auto start next round after delay
      const timer = setTimeout(() => {
        startNextRound();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isResolved, startNextRound]);

  return (
    <Card variant="glass" className="relative flex-1 overflow-hidden">
      {/* Main content */}
      <div className="relative z-0">
        {/* Price display */}
        <PriceDisplay
          asset={selectedAsset}
          price={price}
          previousPrice={previousPrice}
          change24h={change24h}
          priceHistory={priceHistory}
        />

        {/* Pool display */}
        <PoolDisplay round={round} userBet={userBet} />

        {/* Betting panel (only when betting is open and no active bet) */}
        {gamePhase === 'IDLE' && !isLocked && !isResolved && (
          <BettingPanel
            round={round}
            balance={balance}
            timeRemaining={bettingTimeRemaining}
            canBet={canPlaceBet}
            onPlaceBet={placeBet}
          />
        )}

        {/* Locked state (betting closed, waiting for resolution) */}
        {isLocked && !userBet && (
          <div className="px-4 py-8 text-center">
            <div className="text-amber-400 text-lg font-semibold">
              Betting closed
            </div>
            <div className="text-muted mt-2">
              Waiting for round to resolve...
            </div>
          </div>
        )}
      </div>

      {/* Countdown overlay (when user has active bet) */}
      <AnimatePresence>
        {gamePhase === 'WATCHING' && userBet && !isResolved && (
          <CountdownOverlay
            round={round}
            userBet={userBet}
            currentPrice={price}
            timeRemaining={timeRemaining}
          />
        )}
      </AnimatePresence>

      {/* Result overlay */}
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
