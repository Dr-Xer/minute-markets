'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Bet, Round } from '@/types';
import { CountdownRing } from '@/components/ui/CountdownRing';
import { formatUSD, formatPrice, cn } from '@/lib/utils';
import { ROUND_DURATION } from '@/lib/constants';

interface CountdownOverlayProps {
  round: Round;
  userBet: Bet;
  currentPrice: number;
  timeRemaining: number;
}

export function CountdownOverlay({
  round,
  userBet,
  currentPrice,
  timeRemaining,
}: CountdownOverlayProps) {
  const priceDiff = currentPrice - round.entryPrice;
  const priceChangePercent = (priceDiff / round.entryPrice) * 100;
  const isWinning =
    (userBet.direction === 'UP' && priceDiff > 0) ||
    (userBet.direction === 'DOWN' && priceDiff < 0);

  const Icon = userBet.direction === 'UP' ? TrendingUp : TrendingDown;
  const directionColor =
    userBet.direction === 'UP' ? 'text-emerald-400' : 'text-rose-400';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="absolute inset-0 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm z-10"
    >
      {/* Direction badge */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className={cn(
          'flex items-center gap-2 px-4 py-2 rounded-full mb-6',
          userBet.direction === 'UP'
            ? 'bg-emerald-500/20 text-emerald-400'
            : 'bg-rose-500/20 text-rose-400'
        )}
      >
        <Icon className="w-5 h-5" />
        <span className="font-bold">
          You bet {userBet.direction}
        </span>
      </motion.div>

      {/* Countdown ring */}
      <CountdownRing
        remaining={timeRemaining}
        total={ROUND_DURATION / 1000}
        size={160}
        strokeWidth={8}
        showMinutes
      />

      {/* Price comparison */}
      <div className="mt-8 space-y-2 text-center">
        <div className="text-muted text-sm">Entry Price</div>
        <div className="text-xl font-bold">${formatPrice(round.entryPrice)}</div>

        <div className="text-muted text-sm mt-4">Current Price</div>
        <motion.div
          key={Math.floor(currentPrice)}
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          className={cn(
            'text-3xl font-bold',
            isWinning ? 'text-emerald-400' : 'text-rose-400'
          )}
        >
          ${formatPrice(currentPrice)}
        </motion.div>

        <div
          className={cn(
            'text-lg font-semibold',
            isWinning ? 'text-emerald-400' : 'text-rose-400'
          )}
        >
          {priceDiff >= 0 ? '+' : ''}
          {formatPrice(priceDiff)} ({priceChangePercent >= 0 ? '+' : ''}
          {priceChangePercent.toFixed(2)}%)
        </div>
      </div>

      {/* Status */}
      <div className="mt-6 text-center">
        <div
          className={cn(
            'text-lg font-semibold',
            isWinning ? 'text-emerald-400' : 'text-rose-400'
          )}
        >
          {isWinning ? "You're winning! 🎉" : 'Waiting...'}
        </div>
        <div className="text-sm text-muted mt-1">
          Potential payout: {formatUSD(userBet.potentialPayout)}
        </div>
      </div>
    </motion.div>
  );
}
