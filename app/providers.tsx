'use client';

import { ReactNode, useEffect, useState } from 'react';
import { useUserStore } from '@/stores/userStore';
import { useEngagementStore } from '@/stores/engagementStore';
import { useGameStore } from '@/stores/gameStore';
import { LoadingScreen } from '@/components/ui/LoadingScreen';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const [isHydrated, setIsHydrated] = useState(false);
  const initializeRecentWins = useGameStore((s) => s.initializeRecentWins);

  useEffect(() => {
    // Rehydrate persisted stores
    useUserStore.persist.rehydrate();
    useEngagementStore.persist.rehydrate();

    // Initialize recent wins feed
    initializeRecentWins();

    // Small delay for smooth transition
    const timer = setTimeout(() => {
      setIsHydrated(true);
    }, 300);

    return () => clearTimeout(timer);
  }, [initializeRecentWins]);

  // Show loading screen until hydrated
  if (!isHydrated) {
    return <LoadingScreen />;
  }

  return <>{children}</>;
}
