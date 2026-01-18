'use client';

import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Trophy, Flame, Gift, X } from 'lucide-react';
import { Achievement } from '@/types';
import { cn } from '@/lib/utils';

interface AchievementToastProps {
  achievement: Achievement;
  onDismiss: () => void;
  autoDismiss?: boolean;
  autoDismissDelay?: number;
}

export function AchievementToast({
  achievement,
  onDismiss,
  autoDismiss = true,
  autoDismissDelay = 3000,
}: AchievementToastProps) {
  // Auto dismiss after delay
  useEffect(() => {
    if (autoDismiss) {
      const timer = setTimeout(onDismiss, autoDismissDelay);
      return () => clearTimeout(timer);
    }
  }, [autoDismiss, autoDismissDelay, onDismiss]);

  const getConfig = () => {
    switch (achievement.type) {
      case 'XP':
        return {
          icon: Zap,
          bgClass: 'bg-violet-500/20',
          iconClass: 'text-violet-400',
          borderClass: 'border-violet-500/30',
        };
      case 'LEVEL_UP':
        return {
          icon: Trophy,
          bgClass: 'bg-amber-500/20',
          iconClass: 'text-amber-400',
          borderClass: 'border-amber-500/30',
        };
      case 'STREAK':
        return {
          icon: Flame,
          bgClass: 'bg-orange-500/20',
          iconClass: 'text-orange-400',
          borderClass: 'border-orange-500/30',
        };
      case 'DAILY_BONUS':
        return {
          icon: Gift,
          bgClass: 'bg-emerald-500/20',
          iconClass: 'text-emerald-400',
          borderClass: 'border-emerald-500/30',
        };
      default:
        return {
          icon: Zap,
          bgClass: 'bg-white/10',
          iconClass: 'text-white',
          borderClass: 'border-white/20',
        };
    }
  };

  const config = getConfig();
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: -20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -20, scale: 0.95 }}
      className={cn(
        'flex items-center gap-3 px-4 py-3 rounded-xl border backdrop-blur-sm',
        config.bgClass,
        config.borderClass
      )}
    >
      {/* Icon */}
      <div className={cn('p-2 rounded-lg', config.bgClass)}>
        <Icon className={cn('w-5 h-5', config.iconClass)} />
      </div>

      {/* Content */}
      <div className="flex-1">
        <div className="font-semibold text-sm">{achievement.title}</div>
        <div className="text-xs text-white/60">{achievement.description}</div>
      </div>

      {/* Dismiss button */}
      <button
        onClick={onDismiss}
        className="text-white/40 hover:text-white transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </motion.div>
  );
}

// Toast container component
interface AchievementToastContainerProps {
  achievements: Achievement[];
  onDismiss: (id: string) => void;
}

export function AchievementToastContainer({
  achievements,
  onDismiss,
}: AchievementToastContainerProps) {
  // Show max 3 toasts at a time
  const visibleAchievements = achievements.slice(0, 3);

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2 max-w-sm">
      <AnimatePresence mode="popLayout">
        {visibleAchievements.map((achievement) => (
          <AchievementToast
            key={achievement.id}
            achievement={achievement}
            onDismiss={() => onDismiss(achievement.id)}
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
