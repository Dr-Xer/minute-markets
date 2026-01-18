'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { UserProfile } from '@/types';
import { INITIAL_BALANCE } from '@/lib/constants';
import { generateId } from '@/lib/utils';

interface UserState {
  // Profile
  profile: UserProfile;

  // Actions
  setUsername: (username: string) => void;
  addBalance: (amount: number) => void;
  deductBalance: (amount: number) => boolean;
  resetBalance: () => void;
}

const createDefaultProfile = (): UserProfile => ({
  id: generateId(),
  username: `Player${Math.floor(Math.random() * 10000)}`,
  balance: INITIAL_BALANCE,
  createdAt: Date.now(),
});

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      profile: createDefaultProfile(),

      setUsername: (username: string) => {
        set((state) => ({
          profile: { ...state.profile, username },
        }));
      },

      addBalance: (amount: number) => {
        set((state) => ({
          profile: {
            ...state.profile,
            balance: state.profile.balance + amount,
          },
        }));
      },

      deductBalance: (amount: number) => {
        const { profile } = get();
        if (profile.balance < amount) return false;

        set((state) => ({
          profile: {
            ...state.profile,
            balance: state.profile.balance - amount,
          },
        }));
        return true;
      },

      resetBalance: () => {
        set((state) => ({
          profile: {
            ...state.profile,
            balance: INITIAL_BALANCE,
          },
        }));
      },
    }),
    {
      name: 'minute-markets-user',
      partialize: (state) => ({ profile: state.profile }),
    }
  )
);
