'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Bet, Round } from '@/types';
import { CountdownRing } from '@/components/ui/CountdownRing';
import { LiveChart } from './LiveChart';
import { formatUSD, formatPrice, cn } from '@/lib/utils';
import { ROUND_DURATION } from '@/lib/constants';

interface CountdownOverlayProps {
  round: Round;
  userBet: Bet;
  currentPrice: number;
  timeRemaining: number;
  priceHistory: number[];
}

export function CountdownOverlay({
  round,
  userBet,
  currentPrice,
  timeRemaining,
  priceHistory,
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
      exit={{ opacity: 0, scale: 0.95 }}
      className="absolute inset-0 flex flex-col bg-background/95 backdrop-blur-sm z-10 p-4"
    >
      {/* Top section: Direction badge + Countdown */}
      <div className="flex items-center justify-between mb-4">
        {/* Direction badge */}
        <motion.div
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={cn(
            'flex items-center gap-2 px-3 py-1.5 rounded-full',
            userBet.direction === 'UP'
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/20 text-rose-400'
          )}
        >
          <Icon className="w-4 h-4" />
          <span className="font-bold text-sm">
            {userBet.direction}
          </span>
        </motion.div>

        {/* Mini countdown */}
        <CountdownRing
          remaining={timeRemaining}
          total={ROUND_DURATION / 1000}
          size={56}
          strokeWidth={4}
          showMinutes
        />
      </div>

      {/* Live Chart - Main focus */}
      <div className="flex-1 min-h-0 mb-4">
        <LiveChart
          priceHistory={priceHistory}
          entryPrice={round.entryPrice}
          direction={userBet.direction}
          className="h-full"
        />
      </div>

      {/* Bottom section: Price info */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="bg-white/5 rounded-2xl p-4"
      >
        <div className="flex items-center justify-between mb-3">
          {/* Entry price */}
          <div>
            <div className="text-xs text-muted">Entry</div>
            <div className="font-semibold">${formatPrice(round.entryPrice)}</div>
          </div>

          {/* Current price */}
          <div className="text-right">
            <div className="text-xs text-muted">Current</div>
            <motion.div
              key={Math.floor(currentPrice * 100)}
              initial={{ scale: 1.1 }}
              animate={{ scale: 1 }}
              className={cn(
                'text-xl font-bold',
                isWinning ? 'text-emerald-400' : 'text-rose-400'
              )}
            >
              ${formatPrice(currentPrice)}
            </motion.div>
          </div>
        </div>

        {/* Price change + Status */}
        <div className="flex items-center justify-between">
          <div
            className={cn(
              'font-semibold',
              isWinning ? 'text-emerald-400' : 'text-rose-400'
            )}
          >
            {priceDiff >= 0 ? '+' : ''}
            {formatPrice(priceDiff)} ({priceChangePercent >= 0 ? '+' : ''}
            {priceChangePercent.toFixed(2)}%)
          </div>

          <div className="text-right">
            <div
              className={cn(
                'text-sm font-semibold',
                isWinning ? 'text-emerald-400' : 'text-rose-400'
              )}
            >
              {isWinning ? "Winning!" : 'Waiting...'}
            </div>
            <div className="text-xs text-muted">
              Payout: {formatUSD(userBet.potentialPayout)}
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
