'use client';

import { motion } from 'framer-motion';
import { Asset } from '@/types';
import { MARKETS } from '@/lib/constants';
import { usePoolStore } from '@/stores/poolStore';
import { cn } from '@/lib/utils';

interface MarketSelectorProps {
  selectedAsset: Asset;
  onSelect: (asset: Asset) => void;
}

const assets: Asset[] = ['BTC', 'ETH', 'SOL'];

export function MarketSelector({ selectedAsset, onSelect }: MarketSelectorProps) {
  const activeBets = usePoolStore((s) => s.activeBets);

  // Check which assets have active bets
  const assetsWithBets = new Set(activeBets.map((b) => b.asset));

  return (
    <div className="flex justify-center gap-2 px-4">
      {assets.map((asset) => {
        const market = MARKETS[asset];
        const isSelected = asset === selectedAsset;
        const hasBet = assetsWithBets.has(asset);

        return (
          <motion.button
            key={asset}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(asset)}
            className={cn(
              'relative px-6 py-2 rounded-xl font-semibold transition-all',
              'focus:outline-none',
              isSelected
                ? 'text-white'
                : 'text-white/60 hover:text-white/80 bg-white/5 hover:bg-white/10'
            )}
          >
            {isSelected && (
              <motion.div
                layoutId="market-selector-active"
                className="absolute inset-0 gradient-accent rounded-xl"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
              />
            )}
            <span className="relative z-10 flex items-center gap-2">
              <span style={{ color: market.color }}>{market.icon}</span>
              <span>{asset}</span>
            </span>
            {/* Active bet indicator */}
            {hasBet && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute -top-1 -right-1 w-3 h-3 bg-amber-400 rounded-full border-2 border-[#0a0a0f]"
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
