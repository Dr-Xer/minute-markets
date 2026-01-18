'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { useGameStore } from '@/stores/gameStore';
import { formatUSD, cn } from '@/lib/utils';
import { MARKETS } from '@/lib/constants';

export function LiveFeed() {
  const recentWins = useGameStore((s) => s.recentWins);

  if (recentWins.length === 0) return null;

  // Duplicate for seamless scroll
  const duplicatedWins = [...recentWins, ...recentWins];

  return (
    <div className="overflow-hidden bg-white/5 py-2">
      <motion.div
        className="flex gap-6 animate-ticker whitespace-nowrap"
        style={{ width: 'fit-content' }}
      >
        {duplicatedWins.map((win, index) => {
          const market = MARKETS[win.asset];
          const Icon = win.direction === 'UP' ? TrendingUp : TrendingDown;

          return (
            <div
              key={`${win.id}-${index}`}
              className="flex items-center gap-2 text-sm"
            >
              <span className="font-semibold text-white/80">
                @{win.username}
              </span>
              <span className="text-muted">won</span>
              <span className="font-bold text-emerald-400">
                {formatUSD(win.payout)}
              </span>
              <span className="text-muted">on</span>
              <span style={{ color: market.color }}>{win.asset}</span>
              <Icon
                className={cn(
                  'w-4 h-4',
                  win.direction === 'UP' ? 'text-emerald-400' : 'text-rose-400'
                )}
              />
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
