'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock } from 'lucide-react';
import { useUserStore } from '@/stores/userStore';
import { usePoolStore } from '@/stores/poolStore';
import { useMockPrice } from '@/hooks/useMockPrice';
import { useRound } from '@/hooks/useRound';
import { Button } from '@/components/ui/Button';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { LiveChart } from './LiveChart';
import { BetsDashboard } from './BetsDashboard';
import { formatUSD, formatPrice, formatTimeRemaining, triggerHaptic, cn } from '@/lib/utils';
import { calculatePotentialPayout, getTotalPool } from '@/lib/poolMath';
import { STAKES, DEFAULT_STAKE, MARKETS } from '@/lib/constants';
import { Stake, Asset } from '@/types';

const assets: Asset[] = ['BTC', 'ETH', 'SOL'];

interface NewBetPanelProps {
  compact?: boolean;
}

export function NewBetPanel({ compact = false }: NewBetPanelProps) {
  const [stake, setStake] = useState<Stake>(DEFAULT_STAKE);

  const balance = useUserStore((s) => s.profile.balance);
  const activeBets = usePoolStore((s) => s.activeBets);

  // Get available assets (ones without bets)
  const availableAssets = assets.filter(
    (a) => !activeBets.some((b) => b.asset === a)
  );

  // Track selected asset - auto-select first available
  const [selectedAsset, setSelectedAsset] = useState<Asset>(
    availableAssets[0] || 'BTC'
  );

  // Update selected asset when available assets change
  useEffect(() => {
    if (availableAssets.length > 0 && !availableAssets.includes(selectedAsset)) {
      setSelectedAsset(availableAssets[0]);
    }
  }, [availableAssets, selectedAsset]);

  const round = usePoolStore((s) => s.rounds[selectedAsset]);
  const { price } = useMockPrice(selectedAsset);
  const { placeBet, canPlaceBet, bettingTimeRemaining, priceHistory } = useRound(selectedAsset);

  // Calculate payouts
  const totalPool = getTotalPool(round.upPool, round.downPool);
  const upPayout = calculatePotentialPayout(totalPool, round.upPool, stake);
  const downPayout = calculatePotentialPayout(totalPool, round.downPool, stake);

  const insufficientBalance = balance < stake;
  const canBet = canPlaceBet && !insufficientBalance;

  const handlePlaceBet = (direction: 'UP' | 'DOWN') => {
    triggerHaptic('heavy');
    placeBet(direction, stake);
  };

  // If all assets have bets, show the dashboard
  if (availableAssets.length === 0) {
    return <BetsDashboard />;
  }

  const market = MARKETS[selectedAsset];

  return (
    <div className={cn('flex flex-col', compact ? 'p-5' : 'h-full p-3')}>
      {/* Row 1: Asset tabs + Timer */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {availableAssets.map((asset) => {
            const m = MARKETS[asset];
            const isSelected = asset === selectedAsset;
            return (
              <button
                key={asset}
                onClick={() => setSelectedAsset(asset)}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg font-semibold transition-all px-3 py-1.5 text-sm',
                  isSelected
                    ? 'bg-white/10 text-white'
                    : 'text-white/50 hover:text-white/80'
                )}
              >
                <span style={{ color: m.color }}>{m.icon}</span>
                <span>{asset}</span>
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-1.5 text-amber-400 bg-amber-500/10 px-3 py-1.5 rounded-lg">
          <Clock className="w-4 h-4" />
          <span className="font-mono font-bold text-sm">
            {formatTimeRemaining(bettingTimeRemaining * 1000)}
          </span>
        </div>
      </div>

      {/* Row 2: Stake selector (below tickers) */}
      <div className="mb-3">
        <ChipSelector
          options={STAKES}
          value={stake}
          onChange={(v) => setStake(v as Stake)}
          formatLabel={(v) => `$${v}`}
        />
      </div>

      {/* Row 3: Price + Pool info */}
      <div className="flex items-center justify-between mb-3">
        <span className="font-bold text-2xl">
          ${formatPrice(price)}
        </span>
        <div className="flex gap-2 text-sm">
          <span className="text-emerald-400">{formatUSD(round.upPool)} ↑</span>
          <span className="text-muted">|</span>
          <span className="text-rose-400">{formatUSD(round.downPool)} ↓</span>
        </div>
      </div>

      {/* Chart */}
      <div className={cn(
        'rounded-xl overflow-hidden bg-black/20',
        compact ? 'h-36 mb-4' : 'flex-1 min-h-0 mb-2'
      )}>
        <LiveChart
          priceHistory={priceHistory}
          entryPrice={price}
          direction="UP"
          className="h-full"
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
          <TrendingUp className="w-6 h-6 mb-1" />
          <span className="font-bold">HIGHER</span>
        </Button>

        <Button
          variant="down"
          size="lg"
          disabled={!canBet}
          onClick={() => handlePlaceBet('DOWN')}
          className="flex-col py-3"
        >
          <TrendingDown className="w-6 h-6 mb-1" />
          <span className="font-bold">LOWER</span>
        </Button>
      </div>

      {insufficientBalance && (
        <p className="text-center text-rose-400 text-sm mt-2">
          Insufficient balance
        </p>
      )}
    </div>
  );
}
