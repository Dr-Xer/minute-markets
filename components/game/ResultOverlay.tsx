'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, X, Minus, TrendingUp, TrendingDown } from 'lucide-react';
import { Bet, Round, RoundResult } from '@/types';
import { Button } from '@/components/ui/Button';
import { formatUSD, formatPrice, cn } from '@/lib/utils';

interface ResultOverlayProps {
  round: Round;
  userBet: Bet | null;
  onPlayAgain: () => void;
}

// Confetti particle component
function ConfettiParticle({ delay, color }: { delay: number; color: string }) {
  const randomX = Math.random() * 100;
  const randomRotation = Math.random() * 720 - 360;
  const randomDuration = 2 + Math.random() * 2;

  return (
    <motion.div
      className="absolute w-3 h-3 rounded-sm"
      style={{
        backgroundColor: color,
        left: `${randomX}%`,
        top: '-20px',
      }}
      initial={{ y: 0, rotate: 0, opacity: 1 }}
      animate={{
        y: '120vh',
        rotate: randomRotation,
        opacity: [1, 1, 0],
      }}
      transition={{
        duration: randomDuration,
        delay,
        ease: 'easeIn',
      }}
    />
  );
}

// Confetti explosion
function Confetti() {
  const colors = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];
  const particles = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    color: colors[i % colors.length],
    delay: Math.random() * 0.5,
  }));

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden z-50">
      {particles.map((p) => (
        <ConfettiParticle key={p.id} delay={p.delay} color={p.color} />
      ))}
    </div>
  );
}

export function ResultOverlay({ round, userBet, onPlayAgain }: ResultOverlayProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  const result = userBet?.result;
  const isWin = result === 'WIN';
  const isDoji = result === 'DOJI';
  const payout = userBet?.payout || 0;
  const stake = userBet?.amount || 0;

  // Show confetti for wins
  useEffect(() => {
    if (isWin) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isWin]);

  // Result styling
  const getResultConfig = () => {
    if (isWin) {
      return {
        icon: Trophy,
        title: 'YOU WON!',
        subtitle: `+${formatUSD(payout - stake)} profit`,
        bgClass: 'bg-emerald-500/10',
        textClass: 'text-emerald-400',
        iconBgClass: 'gradient-up',
      };
    }
    if (isDoji) {
      return {
        icon: Minus,
        title: 'DOJI',
        subtitle: 'Price unchanged - House wins',
        bgClass: 'bg-amber-500/10',
        textClass: 'text-amber-400',
        iconBgClass: 'gradient-gold',
      };
    }
    return {
      icon: X,
      title: 'Not this time',
      subtitle: 'Better luck next round',
      bgClass: 'bg-rose-500/10',
      textClass: 'text-rose-400',
      iconBgClass: 'gradient-down',
    };
  };

  const config = getResultConfig();
  const Icon = config.icon;
  const DirectionIcon = userBet?.direction === 'UP' ? TrendingUp : TrendingDown;

  return (
    <>
      {showConfetti && <Confetti />}

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="absolute inset-0 flex flex-col items-center justify-center bg-background/95 backdrop-blur-sm z-20 px-4"
      >
        {/* Result icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', bounce: 0.5 }}
          className={cn(
            'w-20 h-20 rounded-full flex items-center justify-center mb-6',
            config.iconBgClass
          )}
        >
          <Icon className="w-10 h-10 text-white" />
        </motion.div>

        {/* Title */}
        <motion.h2
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={cn('text-4xl font-bold mb-2', config.textClass)}
        >
          {config.title}
        </motion.h2>

        {/* Subtitle / Profit */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={cn('text-xl font-semibold mb-8', config.textClass)}
        >
          {config.subtitle}
        </motion.p>

        {/* Details card */}
        {userBet && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="w-full max-w-sm bg-white/5 rounded-2xl p-4 space-y-3"
          >
            {/* Direction */}
            <div className="flex justify-between items-center">
              <span className="text-muted">Direction</span>
              <span
                className={cn(
                  'flex items-center gap-1 font-semibold',
                  userBet.direction === 'UP' ? 'text-emerald-400' : 'text-rose-400'
                )}
              >
                <DirectionIcon className="w-4 h-4" />
                {userBet.direction}
              </span>
            </div>

            {/* Entry price */}
            <div className="flex justify-between items-center">
              <span className="text-muted">Entry</span>
              <span className="font-semibold">${formatPrice(round.entryPrice)}</span>
            </div>

            {/* Exit price */}
            <div className="flex justify-between items-center">
              <span className="text-muted">Exit</span>
              <span
                className={cn(
                  'font-semibold',
                  round.exitPrice! > round.entryPrice
                    ? 'text-emerald-400'
                    : round.exitPrice! < round.entryPrice
                    ? 'text-rose-400'
                    : 'text-amber-400'
                )}
              >
                ${formatPrice(round.exitPrice!)}
              </span>
            </div>

            <div className="border-t border-white/10 my-2" />

            {/* Stake */}
            <div className="flex justify-between items-center">
              <span className="text-muted">Stake</span>
              <span className="font-semibold">{formatUSD(stake)}</span>
            </div>

            {/* Payout */}
            <div className="flex justify-between items-center">
              <span className="text-muted">Payout</span>
              <span className={cn('font-bold text-lg', config.textClass)}>
                {formatUSD(payout)}
              </span>
            </div>
          </motion.div>
        )}

        {/* Play again button */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-8"
        >
          <Button
            variant="accent"
            size="xl"
            onClick={onPlayAgain}
            className="px-12"
          >
            Play Again
          </Button>
        </motion.div>
      </motion.div>
    </>
  );
}
