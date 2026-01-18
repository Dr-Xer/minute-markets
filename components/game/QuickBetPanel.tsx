'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Plus, X } from 'lucide-react';
import { useGameStore } from '@/stores/gameStore';
import { useUserStore } from '@/stores/userStore';
import { usePoolStore } from '@/stores/poolStore';
import { useMockPrice } from '@/hooks/useMockPrice';
import { useRound } from '@/hooks/useRound';
import { Button } from '@/components/ui/Button';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { formatUSD, formatPrice, formatTimeRemaining, triggerHaptic, cn } from '@/lib/utils';
import { calculatePotentialPayout, getTotalPool } from '@/lib/poolMath';
import { STAKES, DEFAULT_STAKE, MARKETS } from '@/lib/constants';
import { Stake, Asset } from '@/types';

const assets: Asset[] = ['BTC', 'ETH', 'SOL'];

export function QuickBetPanel() {
  const [isExpanded, setIsExpanded] = useState(true); // Start expanded
  const [selectedAsset, setSelectedAsset] = useState<Asset>('BTC');
  const prevBetCountRef = useRef(0);
  const [stake, setStake] = useState<Stake>(DEFAULT_STAKE);

  const balance = useUserStore((s) => s.profile.balance);
  const activeBets = usePoolStore((s) => s.activeBets);
  const round = usePoolStore((s) => s.rounds[selectedAsset]);
  const { price } = useMockPrice(selectedAsset);
  const { placeBet, canPlaceBet, bettingTimeRemaining } = useRound(selectedAsset);

  // Get available assets (ones without bets)
  const availableAssets = assets.filter(
    (a) => !activeBets.some((b) => b.asset === a)
  );

  // Auto-expand and select first available asset when bet count changes
  useEffect(() => {
    if (activeBets.length > prevBetCountRef.current && availableAssets.length > 0) {
      // A new bet was just placed
      setIsExpanded(true);
      setSelectedAsset(availableAssets[0]);
    }
    prevBetCountRef.current = activeBets.length;
  }, [activeBets.length, availableAssets]);

  // Check if user already has bet on this asset
  const hasExistingBet = activeBets.some((b) => b.asset === selectedAsset);

  // Calculate payouts
  const totalPool = getTotalPool(round.upPool, round.downPool);
  const upPayout = calculatePotentialPayout(totalPool, round.upPool, stake);
  const downPayout = calculatePotentialPayout(totalPool, round.downPool, stake);

  const insufficientBalance = balance < stake;
  const canBet = canPlaceBet && !insufficientBalance && !hasExistingBet;

  const handlePlaceBet = (direction: 'UP' | 'DOWN') => {
    triggerHaptic('heavy');
    placeBet(direction, stake);
    // Don't collapse - the useEffect will handle selecting next asset
  };

  // If no assets available, don't show panel
  if (availableAssets.length === 0) {
    return (
      <div className="px-4 py-3 border-t border-white/10 bg-white/[0.02] text-center">
        <span className="text-sm text-muted">All pairs have active bets</span>
      </div>
    );
  }

  return (
    <div className="border-t border-white/10 bg-[#0a0a0f]">
      <AnimatePresence mode="wait">
        {!isExpanded ? (
          // Collapsed state - just a button to expand
          <motion.button
            key="collapsed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              // Select first available asset
              if (!availableAssets.includes(selectedAsset)) {
                setSelectedAsset(availableAssets[0]);
              }
              setIsExpanded(true);
            }}
            className="w-full px-4 py-3 flex items-center justify-center gap-2 text-violet-400 hover:bg-white/5 transition-colors"
          >
            <Plus className="w-5 h-5" />
            <span className="font-semibold">Place New Bet</span>
          </motion.button>
        ) : (
          // Expanded state - betting controls
          <motion.div
            key="expanded"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="px-4 py-4 space-y-4">
              {/* Header with close button */}
              <div className="flex items-center justify-between">
                <div>
                  <span className="font-semibold text-violet-400">Add another bet?</span>
                  <span className="text-sm text-muted ml-2">
                    {availableAssets.length} pair{availableAssets.length > 1 ? 's' : ''} available
                  </span>
                </div>
                <button
                  onClick={() => setIsExpanded(false)}
                  className="p-1 text-muted hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Asset selector */}
              <div className="flex gap-2">
                {availableAssets.map((asset) => {
                  const market = MARKETS[asset];
                  const isSelected = asset === selectedAsset;
                  return (
                    <button
                      key={asset}
                      onClick={() => setSelectedAsset(asset)}
                      className={cn(
                        'flex-1 flex items-center justify-center gap-2 py-2 rounded-xl font-semibold transition-all',
                        isSelected
                          ? 'bg-white/10 text-white'
                          : 'bg-white/5 text-white/60 hover:bg-white/10'
                      )}
                    >
                      <span style={{ color: market.color }}>{market.icon}</span>
                      <span>{asset}</span>
                    </button>
                  );
                })}
              </div>

              {/* Price & Timer */}
              <div className="flex items-center justify-between bg-white/5 rounded-xl px-3 py-2">
                <div>
                  <div className="text-xs text-muted">{selectedAsset}/USD</div>
                  <div className="font-bold">${formatPrice(price)}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-muted">Closes in</div>
                  <div className="font-mono font-bold text-amber-400">
                    {formatTimeRemaining(bettingTimeRemaining * 1000)}
                  </div>
                </div>
              </div>

              {/* Stake selector */}
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted">Amount</span>
                <ChipSelector
                  options={STAKES}
                  value={stake}
                  onChange={(v) => setStake(v as Stake)}
                  formatLabel={(v) => `$${v}`}
                />
              </div>

              {/* Bet buttons */}
              <div className="grid grid-cols-2 gap-3">
                <Button
                  variant="up"
                  size="lg"
                  disabled={!canBet}
                  onClick={() => handlePlaceBet('UP')}
                  className="flex-col py-3"
                >
                  <TrendingUp className="w-5 h-5 mb-1" />
                  <span className="font-bold text-sm">HIGHER</span>
                  <span className="text-xs opacity-70">{formatUSD(upPayout)}</span>
                </Button>

                <Button
                  variant="down"
                  size="lg"
                  disabled={!canBet}
                  onClick={() => handlePlaceBet('DOWN')}
                  className="flex-col py-3"
                >
                  <TrendingDown className="w-5 h-5 mb-1" />
                  <span className="font-bold text-sm">LOWER</span>
                  <span className="text-xs opacity-70">{formatUSD(downPayout)}</span>
                </Button>
              </div>

              {/* Error messages */}
              {hasExistingBet && (
                <p className="text-center text-amber-400 text-sm">
                  You already have a bet on {selectedAsset}
                </p>
              )}
              {insufficientBalance && !hasExistingBet && (
                <p className="text-center text-rose-400 text-sm">
                  Insufficient balance
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
