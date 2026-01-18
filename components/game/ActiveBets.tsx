'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock, X } from 'lucide-react';
import { usePoolStore } from '@/stores/poolStore';
import { useGameStore } from '@/stores/gameStore';
import { useMockPrice } from '@/hooks/useMockPrice';
import { Asset, Bet } from '@/types';
import { formatUSD, formatPrice, formatTimeRemaining, cn } from '@/lib/utils';

interface ActiveBetCardProps {
  bet: Bet;
  onSelect: () => void;
  isSelected: boolean;
}

function ActiveBetCard({ bet, onSelect, isSelected }: ActiveBetCardProps) {
  const round = usePoolStore((s) => s.rounds[bet.asset]);
  const { price } = useMockPrice(bet.asset);

  const timeRemaining = Math.max(0, Math.floor((round.endTime - Date.now()) / 1000));
  const priceDiff = price - round.entryPrice;
  const priceChangePercent = (priceDiff / round.entryPrice) * 100;
  const isWinning =
    (bet.direction === 'UP' && priceDiff > 0) ||
    (bet.direction === 'DOWN' && priceDiff < 0);

  return (
    <motion.button
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      onClick={onSelect}
      className={cn(
        'flex items-center gap-3 px-3 py-2 rounded-xl border transition-all text-left w-full',
        isSelected
          ? 'bg-white/10 border-white/20'
          : 'bg-white/5 border-transparent hover:bg-white/10',
        isWinning ? 'border-l-emerald-500' : 'border-l-rose-500',
        'border-l-2'
      )}
    >
      {/* Asset & Direction */}
      <div className="flex items-center gap-2">
        <span className="font-bold text-sm">{bet.asset}</span>
        <div
          className={cn(
            'p-1 rounded',
            bet.direction === 'UP'
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/20 text-rose-400'
          )}
        >
          {bet.direction === 'UP' ? (
            <TrendingUp className="w-3 h-3" />
          ) : (
            <TrendingDown className="w-3 h-3" />
          )}
        </div>
      </div>

      {/* P/L */}
      <div
        className={cn(
          'text-sm font-bold flex-1 text-right',
          isWinning ? 'text-emerald-400' : 'text-rose-400'
        )}
      >
        {priceChangePercent >= 0 ? '+' : ''}
        {priceChangePercent.toFixed(2)}%
      </div>

      {/* Timer */}
      <div className="flex items-center gap-1 text-xs text-amber-400">
        <Clock className="w-3 h-3" />
        <span className="font-mono">{formatTimeRemaining(timeRemaining * 1000)}</span>
      </div>
    </motion.button>
  );
}

export function ActiveBets() {
  const activeBets = usePoolStore((s) => s.activeBets);
  const selectedAsset = useGameStore((s) => s.selectedAsset);
  const selectAsset = useGameStore((s) => s.selectAsset);

  if (activeBets.length === 0) return null;

  return (
    <div className="px-4 py-2">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs text-muted font-medium">Active Bets ({activeBets.length})</span>
      </div>
      <div className="flex flex-col gap-1">
        <AnimatePresence mode="popLayout">
          {activeBets.map((bet) => (
            <ActiveBetCard
              key={bet.id}
              bet={bet}
              isSelected={bet.asset === selectedAsset}
              onSelect={() => selectAsset(bet.asset)}
            />
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
