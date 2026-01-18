'use client';

import { motion } from 'framer-motion';
import { Star } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LevelProgressProps {
  level: number;
  progress: number; // 0 to 1
  xpToNext: number;
  className?: string;
}

export function LevelProgress({
  level,
  progress,
  xpToNext,
  className,
}: LevelProgressProps) {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {/* Level badge */}
      <div className="relative">
        <div className="w-12 h-12 rounded-full gradient-accent flex items-center justify-center">
          <span className="text-lg font-bold">{level}</span>
        </div>
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="absolute -top-1 -right-1"
        >
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
        </motion.div>
      </div>

      {/* Progress bar */}
      <div className="flex-1">
        <div className="flex justify-between text-xs mb-1">
          <span className="text-white/60">Level {level}</span>
          <span className="text-white/40">{xpToNext} XP to next</span>
        </div>
        <div className="h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full gradient-accent rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${progress * 100}%` }}
            transition={{ type: 'spring', bounce: 0.2 }}
          />
        </div>
      </div>
    </div>
  );
}
