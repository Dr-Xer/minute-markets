'use client';

import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Round, Bet } from '@/types';
import { formatUSD, cn } from '@/lib/utils';
import { calculatePoolPercentage, formatOddsDisplay, getTotalPool } from '@/lib/poolMath';

interface PoolDisplayProps {
  round: Round;
  userBet: Bet | null;
}

export function PoolDisplay({ round, userBet }: PoolDisplayProps) {
  const totalPool = getTotalPool(round.upPool, round.downPool);
  const upPercent = calculatePoolPercentage(round.upPool, totalPool);
  const downPercent = calculatePoolPercentage(round.downPool, totalPool);

  const upOdds = formatOddsDisplay(round.upPool, round.downPool, 'UP');
  const downOdds = formatOddsDisplay(round.upPool, round.downPool, 'DOWN');

  return (
    <div className="px-4 py-2">
      {/* Pool bar visualization */}
      <div className="relative h-8 rounded-full overflow-hidden bg-white/5 mb-3">
        {/* UP portion */}
        <motion.div
          className="absolute left-0 top-0 h-full gradient-up"
          initial={{ width: '50%' }}
          animate={{ width: `${upPercent}%` }}
          transition={{ type: 'spring', bounce: 0.2 }}
        />
        {/* Labels */}
        <div className="absolute inset-0 flex items-center justify-between px-3 text-sm font-semibold">
          <span className="flex items-center gap-1">
            <TrendingUp className="w-4 h-4" />
            {upPercent.toFixed(0)}%
          </span>
          <span className="flex items-center gap-1">
            {downPercent.toFixed(0)}%
            <TrendingDown className="w-4 h-4" />
          </span>
        </div>
      </div>

      {/* Pool amounts and odds */}
      <div className="flex justify-between text-sm text-muted">
        <div className="flex flex-col items-start">
          <span className="text-emerald-400 font-semibold">{upOdds.multiplier}</span>
          <span>{formatUSD(round.upPool)} ({round.upBetCount} bets)</span>
        </div>
        <div className="text-center">
          <span className="text-white/60">Total Pool</span>
          <div className="font-semibold text-white">{formatUSD(totalPool)}</div>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-rose-400 font-semibold">{downOdds.multiplier}</span>
          <span>{formatUSD(round.downPool)} ({round.downBetCount} bets)</span>
        </div>
      </div>

      {/* User's bet indicator */}
      {userBet && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={cn(
            'mt-3 px-3 py-2 rounded-lg text-sm font-semibold text-center',
            userBet.direction === 'UP'
              ? 'bg-emerald-500/20 text-emerald-400'
              : 'bg-rose-500/20 text-rose-400'
          )}
        >
          Your bet: {formatUSD(userBet.amount)} on {userBet.direction}
          <span className="text-white/60 ml-2">
            (potential: {formatUSD(userBet.potentialPayout)})
          </span>
        </motion.div>
      )}
    </div>
  );
}
