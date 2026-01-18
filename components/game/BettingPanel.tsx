'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, TrendingDown } from 'lucide-react';
import { Direction, Stake, Round } from '@/types';
import { STAKES, DEFAULT_STAKE } from '@/lib/constants';
import { Button } from '@/components/ui/Button';
import { ChipSelector } from '@/components/ui/ChipSelector';
import { formatUSD, formatTimeRemaining, triggerHaptic } from '@/lib/utils';
import { calculatePotentialPayout, getTotalPool } from '@/lib/poolMath';

interface BettingPanelProps {
  round: Round;
  balance: number;
  timeRemaining: number;
  canBet: boolean;
  onPlaceBet: (direction: Direction, amount: number) => void;
}

export function BettingPanel({
  round,
  balance,
  timeRemaining,
  canBet,
  onPlaceBet,
}: BettingPanelProps) {
  const [stake, setStake] = useState<Stake>(DEFAULT_STAKE);

  // Calculate potential payouts
  const totalPool = getTotalPool(round.upPool, round.downPool);
  const upPayout = calculatePotentialPayout(totalPool, round.upPool, stake);
  const downPayout = calculatePotentialPayout(totalPool, round.downPool, stake);

  const insufficientBalance = balance < stake;
  const isDisabled = !canBet || insufficientBalance;

  return (
    <div className="px-4 py-4 space-y-4">
      {/* Timer */}
      <div className="text-center">
        <span className="text-sm text-muted">Betting closes in</span>
        <div className="text-2xl font-bold tabular-nums text-amber-400">
          {formatTimeRemaining(timeRemaining * 1000)}
        </div>
      </div>

      {/* Stake selector */}
      <div className="flex flex-col items-center gap-2">
        <span className="text-sm text-muted">Bet Amount</span>
        <ChipSelector
          options={STAKES}
          value={stake}
          onChange={(v) => setStake(v as Stake)}
          formatLabel={(v) => `$${v}`}
          disabled={!canBet}
        />
        {insufficientBalance && (
          <span className="text-rose-400 text-sm">Insufficient balance</span>
        )}
      </div>

      {/* Betting buttons */}
      <div className="grid grid-cols-2 gap-4">
        {/* UP Button */}
        <Button
          variant="up"
          size="xl"
          disabled={isDisabled}
          onClick={() => {
            triggerHaptic('heavy');
            onPlaceBet('UP', stake);
          }}
          className="flex-col py-6"
        >
          <TrendingUp className="w-8 h-8 mb-2" />
          <span className="text-lg font-bold">HIGHER</span>
          <span className="text-sm opacity-80">Win {formatUSD(upPayout)}</span>
        </Button>

        {/* DOWN Button */}
        <Button
          variant="down"
          size="xl"
          disabled={isDisabled}
          onClick={() => {
            triggerHaptic('heavy');
            onPlaceBet('DOWN', stake);
          }}
          className="flex-col py-6"
        >
          <TrendingDown className="w-8 h-8 mb-2" />
          <span className="text-lg font-bold">LOWER</span>
          <span className="text-sm opacity-80">Win {formatUSD(downPayout)}</span>
        </Button>
      </div>

      {/* Info text */}
      <p className="text-center text-sm text-muted">
        Predict if the price will be higher or lower in 5 minutes
      </p>
    </div>
  );
}
