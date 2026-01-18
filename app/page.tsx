'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { useGameStore } from '@/stores/gameStore';
import { useEngagementStore } from '@/stores/engagementStore';
import { useUserStore } from '@/stores/userStore';
import { usePoolStore } from '@/stores/poolStore';
import { Header } from '@/components/layout/Header';
import { LiveFeed } from '@/components/layout/LiveFeed';
import { MarketSelector } from '@/components/game/MarketSelector';
import { GameScreen } from '@/components/game/GameScreen';
import { BetsList } from '@/components/game/BetsList';
import { NewBetPanel } from '@/components/game/NewBetPanel';
import { BetsDashboard } from '@/components/game/BetsDashboard';
import { AchievementToastContainer } from '@/components/engagement/AchievementToast';
import { DailyBonusModal, useDailyBonusModal } from '@/components/engagement/DailyBonus';

export default function Home() {
  const selectedAsset = useGameStore((s) => s.selectedAsset);
  const selectAsset = useGameStore((s) => s.selectAsset);
  const activeBets = usePoolStore((s) => s.activeBets);
  const hasActiveBets = activeBets.length > 0;
  const allBetsPlaced = activeBets.length >= 3;

  // State for showing new bet panel
  const [showNewBetPanel, setShowNewBetPanel] = useState(false);

  // Engagement state
  const achievements = useEngagementStore((s) => s.achievements);
  const dismissAchievement = useEngagementStore((s) => s.dismissAchievement);
  const checkDailyLogin = useEngagementStore((s) => s.checkDailyLogin);
  const claimDailyBonus = useEngagementStore((s) => s.claimDailyBonus);
  const dailyBonusDay = useEngagementStore((s) => s.dailyBonusDay);

  // User store for adding balance
  const addBalance = useUserStore((s) => s.addBalance);

  // Daily bonus modal state
  const dailyBonusModal = useDailyBonusModal();
  const [hasMounted, setHasMounted] = useState(false);

  // Close new bet panel when a bet is placed
  const prevBetsCount = useRef(activeBets.length);
  useEffect(() => {
    if (activeBets.length > prevBetsCount.current) {
      setShowNewBetPanel(false);
    }
    prevBetsCount.current = activeBets.length;
  }, [activeBets.length]);

  // Check for daily bonus on mount
  useEffect(() => {
    if (hasMounted) return;
    setHasMounted(true);

    const timer = setTimeout(() => {
      const { isNewDay, bonus } = checkDailyLogin();
      if (isNewDay && bonus) {
        dailyBonusModal.show(dailyBonusDay || 1, bonus);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [hasMounted, checkDailyLogin, dailyBonusDay, dailyBonusModal]);

  // Handle claiming daily bonus
  const handleClaimBonus = () => {
    const bonus = claimDailyBonus();
    if (bonus) {
      addBalance(bonus.amount);
    }
    dailyBonusModal.close();
  };

  return (
    <div className="flex flex-col h-dvh">
      {/* Header */}
      <Header />

      {/* Live feed ticker */}
      <LiveFeed />

      {/* Market selector - only show when no bets */}
      {!hasActiveBets && (
        <div className="py-2">
          <MarketSelector
            selectedAsset={selectedAsset}
            onSelect={selectAsset}
          />
        </div>
      )}

      {/* Main content area */}
      <main className="flex-1 flex flex-col overflow-hidden relative">
        {/* New Bet Panel Overlay - available at all times */}
        <AnimatePresence>
          {showNewBetPanel && (
            <>
              {/* Backdrop */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                onClick={() => setShowNewBetPanel(false)}
                className="absolute inset-0 z-40 bg-black/60"
              />
              {/* New Bet Panel - same size as cards */}
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="absolute z-50 left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[440px]
                  bg-gray-900/95 backdrop-blur-xl rounded-3xl border border-white/10
                  shadow-2xl overflow-hidden"
              >
                <div className="flex items-center justify-between px-5 py-3 border-b border-white/10">
                  <span className="font-semibold">Add New Bet</span>
                  <button
                    onClick={() => setShowNewBetPanel(false)}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
                <NewBetPanel compact />
              </motion.div>
            </>
          )}
        </AnimatePresence>

        {hasActiveBets ? (
          // When there are active bets
          allBetsPlaced ? (
            // All 3 bets placed - show dashboard
            <div className="flex-1 overflow-hidden">
              <BetsDashboard />
            </div>
          ) : (
            // Some bets placed - show cards centered with + button
            <div className="flex-1 flex flex-col items-center justify-center p-4">
              {/* Bet Cards + Add Button */}
              <div className="flex items-center gap-6">
                <BetsList />

                {/* Add bet button */}
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setShowNewBetPanel(true)}
                  className="w-24 h-24 rounded-3xl bg-gradient-to-br from-violet-500 to-violet-600
                    flex items-center justify-center shadow-xl shadow-violet-500/30
                    border-2 border-violet-400/30 flex-shrink-0"
                >
                  <Plus className="w-12 h-12 text-white" />
                </motion.button>
              </div>

              {/* Helper text */}
              <p className="text-sm text-muted mt-6">
                {3 - activeBets.length} more bet{3 - activeBets.length > 1 ? 's' : ''} available
              </p>
            </div>
          )
        ) : (
          // When no bets, show T button to start
          <div className="flex-1 flex flex-col items-center justify-center p-4">
            <motion.button
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowNewBetPanel(true)}
              className="w-32 h-32 rounded-3xl bg-gradient-to-br from-violet-500 to-violet-600
                flex items-center justify-center shadow-2xl shadow-violet-500/40
                border-2 border-violet-400/30"
            >
              <span className="text-6xl font-bold text-white">T</span>
            </motion.button>
            <p className="text-lg text-muted mt-6">Tap to start trading</p>
          </div>
        )}
      </main>

      {/* Achievement toasts */}
      <AchievementToastContainer
        achievements={achievements}
        onDismiss={dismissAchievement}
      />

      {/* Daily bonus modal */}
      {dailyBonusModal.pendingBonus && (
        <DailyBonusModal
          isOpen={dailyBonusModal.isOpen}
          currentDay={dailyBonusModal.pendingBonus.day}
          bonus={dailyBonusModal.pendingBonus.bonus}
          onClaim={handleClaimBonus}
          onClose={dailyBonusModal.close}
        />
      )}
    </div>
  );
}
