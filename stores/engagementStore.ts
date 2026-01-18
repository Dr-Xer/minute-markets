'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { EngagementState, Achievement, DailyBonus } from '@/types';
import {
  XP_PER_PREDICTION,
  XP_PER_WIN,
  XP_PER_LEVEL,
  STREAK_MILESTONES,
  DAILY_BONUS_SCHEDULE,
} from '@/lib/constants';
import { generateId, getTodayDate, isYesterday } from '@/lib/utils';

interface EngagementStore extends EngagementState {
  // Achievements queue (for toasts)
  achievements: Achievement[];

  // Actions
  addXP: (amount: number, source?: string) => void;
  recordWin: () => void;
  recordLoss: () => void;
  recordDoji: () => void;
  checkDailyLogin: () => { isNewDay: boolean; bonus: DailyBonus | null };
  claimDailyBonus: () => DailyBonus | null;
  dismissAchievement: (id: string) => void;

  // Computed helpers
  getXPToNextLevel: () => number;
  getLevelProgress: () => number;
}

const initialState: EngagementState = {
  xp: 0,
  level: 1,
  winStreak: 0,
  maxWinStreak: 0,
  dailyStreak: 0,
  maxDailyStreak: 0,
  lastLoginDate: null,
  dailyBonusClaimed: false,
  dailyBonusDay: 0,
  totalPredictions: 0,
  totalWins: 0,
  totalLosses: 0,
  totalDojiLosses: 0,
};

export const useEngagementStore = create<EngagementStore>()(
  persist(
    (set, get) => ({
      ...initialState,
      achievements: [],

      addXP: (amount: number, source?: string) => {
        set((state) => {
          const newXP = state.xp + amount;
          const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;
          const leveledUp = newLevel > state.level;

          const achievements: Achievement[] = [...state.achievements];

          // Add XP achievement
          if (source) {
            achievements.push({
              id: generateId(),
              type: 'XP',
              title: `+${amount} XP`,
              description: source,
              value: amount,
              timestamp: Date.now(),
            });
          }

          // Add level up achievement
          if (leveledUp) {
            achievements.push({
              id: generateId(),
              type: 'LEVEL_UP',
              title: `Level ${newLevel}!`,
              description: 'You leveled up!',
              value: newLevel,
              timestamp: Date.now(),
            });
          }

          return {
            xp: newXP,
            level: newLevel,
            achievements,
          };
        });
      },

      recordWin: () => {
        set((state) => {
          const newStreak = state.winStreak + 1;
          const newMaxStreak = Math.max(newStreak, state.maxWinStreak);

          // Check for streak milestone
          const milestone = STREAK_MILESTONES.find(m => m.count === newStreak);
          const achievements: Achievement[] = [...state.achievements];

          if (milestone) {
            achievements.push({
              id: generateId(),
              type: 'STREAK',
              title: milestone.label,
              description: `${newStreak} wins in a row!`,
              value: newStreak,
              timestamp: Date.now(),
            });
          }

          // Calculate total XP (base + streak bonus)
          const bonusXP = milestone?.xpBonus || 0;
          const totalXPGain = XP_PER_WIN + bonusXP;
          const newXP = state.xp + totalXPGain;
          const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;

          if (newLevel > state.level) {
            achievements.push({
              id: generateId(),
              type: 'LEVEL_UP',
              title: `Level ${newLevel}!`,
              description: 'You leveled up!',
              value: newLevel,
              timestamp: Date.now(),
            });
          }

          return {
            winStreak: newStreak,
            maxWinStreak: newMaxStreak,
            totalWins: state.totalWins + 1,
            totalPredictions: state.totalPredictions + 1,
            xp: newXP,
            level: newLevel,
            achievements,
          };
        });
      },

      recordLoss: () => {
        set((state) => ({
          winStreak: 0,
          totalLosses: state.totalLosses + 1,
          totalPredictions: state.totalPredictions + 1,
        }));
      },

      recordDoji: () => {
        set((state) => ({
          winStreak: 0,
          totalDojiLosses: state.totalDojiLosses + 1,
          totalPredictions: state.totalPredictions + 1,
        }));
      },

      checkDailyLogin: () => {
        const state = get();
        const today = getTodayDate();

        // Already logged in today
        if (state.lastLoginDate === today) {
          return { isNewDay: false, bonus: null };
        }

        // First time or new day
        let newDayInCycle: number;
        let newDailyStreak: number;

        if (!state.lastLoginDate) {
          // First time user
          newDayInCycle = 1;
          newDailyStreak = 1;
        } else if (isYesterday(state.lastLoginDate)) {
          // Consecutive day
          newDailyStreak = state.dailyStreak + 1;
          newDayInCycle = (state.dailyBonusDay % 7) + 1;
        } else {
          // Missed a day - reset
          newDailyStreak = 1;
          newDayInCycle = 1;
        }

        const bonus = DAILY_BONUS_SCHEDULE[newDayInCycle - 1];

        // Update state but don't claim yet
        set({
          lastLoginDate: today,
          dailyBonusClaimed: false,
          dailyBonusDay: newDayInCycle,
          dailyStreak: newDailyStreak,
          maxDailyStreak: Math.max(newDailyStreak, state.maxDailyStreak),
        });

        return { isNewDay: true, bonus };
      },

      claimDailyBonus: (): DailyBonus | null => {
        const state = get();
        if (state.dailyBonusClaimed) return null;

        const bonus = DAILY_BONUS_SCHEDULE[state.dailyBonusDay - 1];
        if (!bonus) return null;

        set((state) => {
          const newXP = state.xp + bonus.xp;
          const newLevel = Math.floor(newXP / XP_PER_LEVEL) + 1;

          return {
            dailyBonusClaimed: true,
            xp: newXP,
            level: newLevel,
            achievements: [
              ...state.achievements,
              {
                id: generateId(),
                type: 'DAILY_BONUS',
                title: `Day ${state.dailyBonusDay} Bonus!`,
                description: `+$${bonus.amount} + ${bonus.xp} XP`,
                value: bonus.amount,
                timestamp: Date.now(),
              },
            ],
          };
        });

        // Return the bonus amount so the caller can add to balance
        return bonus;
      },

      dismissAchievement: (id: string) => {
        set((state) => ({
          achievements: state.achievements.filter(a => a.id !== id),
        }));
      },

      getXPToNextLevel: () => {
        const { xp, level } = get();
        const xpForNextLevel = level * XP_PER_LEVEL;
        return xpForNextLevel - xp;
      },

      getLevelProgress: () => {
        const { xp, level } = get();
        const xpForCurrentLevel = (level - 1) * XP_PER_LEVEL;
        const xpForNextLevel = level * XP_PER_LEVEL;
        const xpInCurrentLevel = xp - xpForCurrentLevel;
        const xpNeededForLevel = xpForNextLevel - xpForCurrentLevel;
        return xpInCurrentLevel / xpNeededForLevel;
      },
    }),
    {
      name: 'minute-markets-engagement',
      partialize: (state) => ({
        xp: state.xp,
        level: state.level,
        winStreak: state.winStreak,
        maxWinStreak: state.maxWinStreak,
        dailyStreak: state.dailyStreak,
        maxDailyStreak: state.maxDailyStreak,
        lastLoginDate: state.lastLoginDate,
        dailyBonusClaimed: state.dailyBonusClaimed,
        dailyBonusDay: state.dailyBonusDay,
        totalPredictions: state.totalPredictions,
        totalWins: state.totalWins,
        totalLosses: state.totalLosses,
        totalDojiLosses: state.totalDojiLosses,
      }),
    }
  )
);
