'use client';

import { motion } from 'framer-motion';
import { Wallet } from 'lucide-react';
import { useUserStore } from '@/stores/userStore';
import { useEngagement } from '@/hooks/useEngagement';
import { WoodpeckerMascot } from '@/components/ui/WoodpeckerMascot';
import { formatUSD, cn, getHeatGlowClass } from '@/lib/utils';

export function Header() {
  const balance = useUserStore((s) => s.profile.balance);
  const { level, levelProgress, winStreak, xp } = useEngagement();

  return (
    <header className="flex items-center justify-between px-4 py-3 glass">
      {/* Logo / Brand */}
      <div className="flex items-center gap-2">
        <WoodpeckerMascot size="md" animate />
        <span className="font-bold text-lg">
          <span className="text-emerald-400">Tap</span>
          <span className="text-amber-400">Tap</span>
          <span className="text-violet-400">Trade</span>
        </span>
      </div>

      {/* Stats */}
      <div className="flex items-center gap-4">
        {/* Win Streak */}
        {winStreak > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={cn(
              'flex items-center gap-1 px-2 py-1 rounded-lg',
              'bg-gradient-to-r from-amber-500/20 to-orange-500/20',
              getHeatGlowClass(winStreak)
            )}
          >
            <span className="text-amber-400">🔥</span>
            <span className="font-bold text-amber-400">{winStreak}</span>
          </motion.div>
        )}

        {/* Level */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <div className="w-10 h-10 rounded-full gradient-accent flex items-center justify-center">
              <span className="font-bold text-sm">{level}</span>
            </div>
            {/* Progress ring */}
            <svg
              className="absolute inset-0 -rotate-90"
              width="40"
              height="40"
            >
              <circle
                cx="20"
                cy="20"
                r="18"
                fill="none"
                stroke="rgba(255,255,255,0.2)"
                strokeWidth="2"
              />
              <circle
                cx="20"
                cy="20"
                r="18"
                fill="none"
                stroke="#8b5cf6"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray={2 * Math.PI * 18}
                strokeDashoffset={2 * Math.PI * 18 * (1 - levelProgress)}
              />
            </svg>
          </div>
        </div>

        {/* Balance */}
        <div className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2">
          <Wallet className="w-4 h-4 text-muted" />
          <motion.span
            key={balance}
            initial={{ scale: 1.1 }}
            animate={{ scale: 1 }}
            className="font-bold tabular-nums"
          >
            {formatUSD(balance)}
          </motion.span>
        </div>
      </div>
    </header>
  );
}
