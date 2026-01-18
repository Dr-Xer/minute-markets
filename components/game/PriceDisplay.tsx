'use client';

import { motion } from 'framer-motion';
import { Asset } from '@/types';
import { MARKETS } from '@/lib/constants';
import { formatPrice, formatPercent, cn } from '@/lib/utils';

interface PriceDisplayProps {
  asset: Asset;
  price: number;
  previousPrice: number;
  change24h: number;
  priceHistory: number[];
}

export function PriceDisplay({
  asset,
  price,
  previousPrice,
  change24h,
  priceHistory,
}: PriceDisplayProps) {
  const market = MARKETS[asset];
  const priceChange = price - previousPrice;
  const isUp = priceChange >= 0;

  // Calculate chart points
  const chartHeight = 60;
  const chartWidth = 200;

  const minPrice = Math.min(...priceHistory);
  const maxPrice = Math.max(...priceHistory);
  const range = maxPrice - minPrice || 1;

  const points = priceHistory.map((p, i) => {
    const x = (i / (priceHistory.length - 1)) * chartWidth;
    const y = chartHeight - ((p - minPrice) / range) * chartHeight;
    return `${x},${y}`;
  }).join(' ');

  return (
    <div className="flex flex-col items-center gap-4 py-4">
      {/* Asset name */}
      <div className="flex items-center gap-2 text-muted">
        <span style={{ color: market.color }} className="text-2xl">
          {market.icon}
        </span>
        <span className="text-lg">{market.name}</span>
      </div>

      {/* Price */}
      <motion.div
        key={Math.floor(price)}
        initial={{ scale: 1.02 }}
        animate={{ scale: 1 }}
        className={cn(
          'text-5xl font-bold tabular-nums transition-colors duration-200',
          isUp ? 'price-up' : 'price-down'
        )}
      >
        ${formatPrice(price)}
      </motion.div>

      {/* 24h change */}
      <div
        className={cn(
          'text-lg font-semibold',
          change24h >= 0 ? 'text-emerald-400' : 'text-rose-400'
        )}
      >
        {formatPercent(change24h)} today
      </div>

      {/* Mini chart */}
      {priceHistory.length > 2 && (
        <svg
          width={chartWidth}
          height={chartHeight}
          className="opacity-50"
        >
          <polyline
            points={points}
            fill="none"
            stroke={isUp ? '#22c55e' : '#ef4444'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      )}
    </div>
  );
}
