'use client';

import { create } from 'zustand';
import { Asset, GamePhase, RecentWin } from '@/types';
import { generateId } from '@/lib/utils';
import { generateFakeWin } from '@/lib/mockSimulator';

interface GameState {
  // Current selection
  selectedAsset: Asset;

  // Game phase for UI
  gamePhase: GamePhase;

  // Recent wins for live feed
  recentWins: RecentWin[];

  // Actions
  selectAsset: (asset: Asset) => void;
  setGamePhase: (phase: GamePhase) => void;
  addRecentWin: (win: RecentWin) => void;
  initializeRecentWins: () => void;
}

const MAX_RECENT_WINS = 20;

export const useGameStore = create<GameState>()((set, get) => ({
  selectedAsset: 'BTC',
  gamePhase: 'IDLE',
  recentWins: [],

  selectAsset: (asset: Asset) => {
    set({ selectedAsset: asset });
  },

  setGamePhase: (phase: GamePhase) => {
    set({ gamePhase: phase });
  },

  addRecentWin: (win: RecentWin) => {
    set((state) => ({
      recentWins: [win, ...state.recentWins.slice(0, MAX_RECENT_WINS - 1)],
    }));
  },

  initializeRecentWins: () => {
    // Generate some initial fake wins for the feed
    const initialWins: RecentWin[] = [];
    for (let i = 0; i < 10; i++) {
      const win = generateFakeWin();
      win.timestamp = Date.now() - i * 5000; // Stagger timestamps
      initialWins.push(win);
    }
    set({ recentWins: initialWins });
  },
}));

// Initialize recent wins on load (client-side only)
if (typeof window !== 'undefined') {
  // Delay initialization to ensure store is ready
  setTimeout(() => {
    const state = useGameStore.getState();
    if (state.recentWins.length === 0) {
      state.initializeRecentWins();
    }
  }, 100);
}
