'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { TrendingUp, TrendingDown, Clock, ChevronDown } from 'lucide-react';
import { Bet, Round } from '@/types';
import { LiveChart } from './LiveChart';
import { formatUSD, formatPrice, formatTimeRemaining, cn } from '@/lib/utils';
import { MARKETS } from '@/lib/constants';

interface BetRowProps {
  bet: Bet;
  round: Round;
  currentPrice: number;
  priceHistory: number[];
  timeRemaining: number;
}

export function BetRow({
  bet,
  round,
  currentPrice,
  priceHistory,
  timeRemaining,
}: BetRowProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const market = MARKETS[bet.asset];
  const priceDiff = currentPrice - round.entryPrice;
  const priceChangePercent = (priceDiff / round.entryPrice) * 100;
  const isWinning =
    (bet.direction === 'UP' && priceDiff > 0) ||
    (bet.direction === 'DOWN' && priceDiff < 0);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      className={cn(
        'rounded-2xl border overflow-hidden transition-colors',
        isWinning
          ? 'bg-emerald-500/5 border-emerald-500/20'
          : 'bg-rose-500/5 border-rose-500/20'
      )}
    >
      {/* Main Row - Always visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-3 flex items-center gap-3"
      >
        {/* Asset icon & name */}
        <div className="flex items-center gap-2 min-w-[70px]">
          <span style={{ color: market.color }} className="text-lg">
            {market.icon}
          </span>
          <span className="font-bold">{bet.asset}</span>
        </div>

        {/* Direction badge */}
        <div
          className={cn(
            'flex items-center gap-1 px-2 py-1 rounded-full text-xs font-bold',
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
          {bet.direction}
        </div>

        {/* Current price & P/L */}
        <div className="flex-1 text-right">
          <div className="font-mono font-bold">${formatPrice(currentPrice)}</div>
          <div
            className={cn(
              'text-sm font-semibold',
              isWinning ? 'text-emerald-400' : 'text-rose-400'
            )}
          >
            {priceChangePercent >= 0 ? '+' : ''}
            {priceChangePercent.toFixed(2)}%
          </div>
        </div>

        {/* Timer */}
        <div className="flex items-center gap-1 text-amber-400 min-w-[60px] justify-end">
          <Clock className="w-4 h-4" />
          <span className="font-mono font-bold text-sm">
            {formatTimeRemaining(timeRemaining * 1000)}
          </span>
        </div>

        {/* Expand indicator */}
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-5 h-5 text-muted" />
        </motion.div>
      </button>

      {/* Expanded content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="px-4 pb-4 space-y-3">
              {/* Chart */}
              <div className="h-32 rounded-xl overflow-hidden bg-black/20">
                <LiveChart
                  priceHistory={priceHistory}
                  entryPrice={round.entryPrice}
                  direction={bet.direction}
                  className="h-full"
                />
              </div>

              {/* Details */}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-muted text-xs">Entry Price</div>
                  <div className="font-bold">${formatPrice(round.entryPrice)}</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-muted text-xs">Bet Amount</div>
                  <div className="font-bold">{formatUSD(bet.amount)}</div>
                </div>
                <div className="bg-white/5 rounded-xl p-3">
                  <div className="text-muted text-xs">Potential Win</div>
                  <div className="font-bold text-emerald-400">
                    {formatUSD(bet.potentialPayout)}
                  </div>
                </div>
                <div
                  className={cn(
                    'rounded-xl p-3',
                    isWinning ? 'bg-emerald-500/10' : 'bg-rose-500/10'
                  )}
                >
                  <div className="text-muted text-xs">Status</div>
                  <div
                    className={cn(
                      'font-bold',
                      isWinning ? 'text-emerald-400' : 'text-rose-400'
                    )}
                  >
                    {isWinning ? 'Winning' : 'Losing'}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
