'use client';

import { motion } from 'framer-motion';
import { Flame } from 'lucide-react';
import { cn, getHeatGlowClass } from '@/lib/utils';
import { STREAK_MILESTONES } from '@/lib/constants';

interface WinStreakProps {
  streak: number;
  maxStreak: number;
  className?: string;
}

export function WinStreak({ streak, maxStreak, className }: WinStreakProps) {
  if (streak === 0) return null;

  // Find current milestone
  const currentMilestone = [...STREAK_MILESTONES]
    .reverse()
    .find(m => streak >= m.count);

  // Find next milestone
  const nextMilestone = STREAK_MILESTONES.find(m => streak < m.count);

  return (
    <motion.div
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={cn(
        'relative flex items-center gap-3 px-4 py-3 rounded-2xl',
        'bg-gradient-to-r from-amber-500/20 to-orange-500/20',
        getHeatGlowClass(streak),
        className
      )}
    >
      {/* Flame icon */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 1,
        }}
      >
        <Flame
          className={cn(
            'w-8 h-8',
            streak >= 10 ? 'text-red-500' :
            streak >= 5 ? 'text-orange-500' :
            'text-amber-400'
          )}
        />
      </motion.div>

      {/* Streak info */}
      <div className="flex flex-col">
        <div className="flex items-baseline gap-2">
          <motion.span
            key={streak}
            initial={{ scale: 1.3 }}
            animate={{ scale: 1 }}
            className="text-2xl font-bold text-amber-400"
          >
            {streak}
          </motion.span>
          <span className="text-sm text-amber-400/80">win streak</span>
        </div>

        {currentMilestone && (
          <span className="text-xs text-amber-400/60">
            {currentMilestone.label}
          </span>
        )}
      </div>

      {/* Progress to next milestone */}
      {nextMilestone && (
        <div className="ml-auto text-right">
          <div className="text-xs text-white/40">
            Next: {nextMilestone.count} wins
          </div>
          <div className="w-16 h-1.5 bg-white/10 rounded-full mt-1 overflow-hidden">
            <motion.div
              className="h-full bg-amber-400 rounded-full"
              initial={{ width: 0 }}
              animate={{
                width: `${(streak / nextMilestone.count) * 100}%`,
              }}
            />
          </div>
        </div>
      )}

      {/* Best streak badge */}
      {streak === maxStreak && maxStreak > 2 && (
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-2 -right-2 bg-gradient-to-r from-amber-400 to-orange-400 text-black text-xs font-bold px-2 py-0.5 rounded-full"
        >
          BEST!
        </motion.div>
      )}
    </motion.div>
  );
}
