'use client';

import { useCallback } from 'react';
import { useEngagementStore } from '@/stores/engagementStore';
import { useUserStore } from '@/stores/userStore';
import { DAILY_BONUS_SCHEDULE } from '@/lib/constants';

export function useEngagement() {
  const engagementStore = useEngagementStore();
  const userStore = useUserStore();

  // Get engagement state
  const {
    xp,
    level,
    winStreak,
    maxWinStreak,
    dailyStreak,
    dailyBonusClaimed,
    dailyBonusDay,
    totalPredictions,
    totalWins,
    achievements,
  } = engagementStore;

  // Computed values
  const levelProgress = engagementStore.getLevelProgress();
  const xpToNextLevel = engagementStore.getXPToNextLevel();
  const winRate =
    totalPredictions > 0
      ? Math.round((totalWins / totalPredictions) * 100)
      : 0;

  // Get current daily bonus info
  const currentDailyBonus = dailyBonusDay > 0
    ? DAILY_BONUS_SCHEDULE[dailyBonusDay - 1]
    : DAILY_BONUS_SCHEDULE[0];

  // Claim daily bonus and add to balance
  const claimDailyBonus = useCallback(() => {
    if (dailyBonusClaimed) return false;

    const bonus = engagementStore.claimDailyBonus();
    if (bonus) {
      userStore.addBalance(bonus.amount);
      return true;
    }
    return false;
  }, [dailyBonusClaimed, engagementStore, userStore]);

  // Dismiss an achievement
  const dismissAchievement = useCallback(
    (id: string) => {
      engagementStore.dismissAchievement(id);
    },
    [engagementStore]
  );

  return {
    // State
    xp,
    level,
    levelProgress,
    xpToNextLevel,
    winStreak,
    maxWinStreak,
    dailyStreak,
    dailyBonusClaimed,
    dailyBonusDay,
    currentDailyBonus,
    totalPredictions,
    totalWins,
    winRate,
    achievements,

    // Actions
    claimDailyBonus,
    dismissAchievement,
  };
}
