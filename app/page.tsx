'use client';

import { useEffect, useState } from 'react';
import { useGameStore } from '@/stores/gameStore';
import { useEngagementStore } from '@/stores/engagementStore';
import { useUserStore } from '@/stores/userStore';
import { Header } from '@/components/layout/Header';
import { LiveFeed } from '@/components/layout/LiveFeed';
import { MarketSelector } from '@/components/game/MarketSelector';
import { GameScreen } from '@/components/game/GameScreen';
import { AchievementToastContainer } from '@/components/engagement/AchievementToast';
import { DailyBonusModal, useDailyBonusModal } from '@/components/engagement/DailyBonus';

export default function Home() {
  const selectedAsset = useGameStore((s) => s.selectedAsset);
  const selectAsset = useGameStore((s) => s.selectAsset);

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

  // Check for daily bonus on mount
  useEffect(() => {
    if (hasMounted) return;
    setHasMounted(true);

    // Small delay to ensure stores are hydrated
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

      {/* Market selector */}
      <div className="py-3">
        <MarketSelector
          selectedAsset={selectedAsset}
          onSelect={selectAsset}
        />
      </div>

      {/* Main game area */}
      <main className="flex-1 flex flex-col px-4 pb-4 overflow-hidden">
        <GameScreen />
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
