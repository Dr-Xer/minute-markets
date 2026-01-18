'use client';

import { useState, useEffect, useCallback, useRef } from 'react';

interface UseCountdownOptions {
  duration: number;  // Duration in seconds
  onComplete?: () => void;
  autoStart?: boolean;
}

export function useCountdown({ duration, onComplete, autoStart = false }: UseCountdownOptions) {
  const [remaining, setRemaining] = useState(duration);
  const [isRunning, setIsRunning] = useState(autoStart);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const onCompleteRef = useRef(onComplete);

  onCompleteRef.current = onComplete;

  const start = useCallback(() => {
    setRemaining(duration);
    setIsRunning(true);
  }, [duration]);

  const stop = useCallback(() => {
    setIsRunning(false);
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const reset = useCallback(() => {
    stop();
    setRemaining(duration);
  }, [duration, stop]);

  useEffect(() => {
    if (!isRunning) return;

    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 0.1) {
          setIsRunning(false);
          onCompleteRef.current?.();
          return 0;
        }
        return prev - 0.1;
      });
    }, 100);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isRunning]);

  const progress = 1 - remaining / duration;

  return {
    remaining,
    progress,
    isRunning,
    start,
    stop,
    reset,
  };
}
