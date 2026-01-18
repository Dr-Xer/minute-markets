'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Gift, Calendar, X } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { DailyBonus as DailyBonusType } from '@/types';
import { DAILY_BONUS_SCHEDULE } from '@/lib/constants';
import { formatUSD, cn } from '@/lib/utils';

interface DailyBonusModalProps {
  isOpen: boolean;
  currentDay: number;
  bonus: DailyBonusType;
  onClaim: () => void;
  onClose: () => void;
}

export function DailyBonusModal({
  isOpen,
  currentDay,
  bonus,
  onClaim,
  onClose,
}: DailyBonusModalProps) {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="relative w-full max-w-sm bg-[#12121a] rounded-3xl p-6 border border-white/10"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/40 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Gift icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', bounce: 0.5, delay: 0.2 }}
            className="mx-auto w-20 h-20 rounded-full gradient-gold flex items-center justify-center mb-4"
          >
            <Gift className="w-10 h-10 text-white" />
          </motion.div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-center mb-2">
            Daily Bonus!
          </h2>
          <p className="text-center text-white/60 mb-6">
            Day {currentDay} of 7
          </p>

          {/* Day indicators */}
          <div className="flex justify-center gap-2 mb-6">
            {DAILY_BONUS_SCHEDULE.map((day, index) => (
              <div
                key={day.day}
                className={cn(
                  'w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold',
                  index + 1 < currentDay
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : index + 1 === currentDay
                    ? 'gradient-gold text-white'
                    : 'bg-white/5 text-white/30'
                )}
              >
                {index + 1 < currentDay ? '✓' : index + 1}
              </div>
            ))}
          </div>

          {/* Reward display */}
          <div className="bg-white/5 rounded-2xl p-4 mb-6">
            <div className="flex justify-between items-center">
              <div>
                <div className="text-sm text-white/60">Today's Reward</div>
                <div className="text-3xl font-bold text-amber-400">
                  {formatUSD(bonus.amount)}
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm text-white/60">Bonus XP</div>
                <div className="text-2xl font-bold text-violet-400">
                  +{bonus.xp}
                </div>
              </div>
            </div>
          </div>

          {/* Claim button */}
          <Button
            variant="accent"
            size="xl"
            onClick={onClaim}
            className="w-full"
          >
            Claim Bonus
          </Button>

          {/* Tip */}
          <p className="text-center text-xs text-white/40 mt-4">
            Come back tomorrow for day {currentDay < 7 ? currentDay + 1 : 1}!
          </p>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

// Hook to manage daily bonus state
export function useDailyBonusModal() {
  const [isOpen, setIsOpen] = useState(false);
  const [pendingBonus, setPendingBonus] = useState<{
    day: number;
    bonus: DailyBonusType;
  } | null>(null);

  const show = (day: number, bonus: DailyBonusType) => {
    setPendingBonus({ day, bonus });
    setIsOpen(true);
  };

  const close = () => {
    setIsOpen(false);
    setPendingBonus(null);
  };

  return {
    isOpen,
    pendingBonus,
    show,
    close,
  };
}
