'use client';

import { useState, useEffect, useRef } from 'react';
import { PricePoint } from '@/types';

const MAX_HISTORY = 120; // 120 data points for 5-minute chart (updates every 2.5s avg)

export function usePriceHistory(currentPrice: number) {
  const [history, setHistory] = useState<PricePoint[]>([]);
  const lastPriceRef = useRef(currentPrice);

  useEffect(() => {
    // Only add to history if price has changed
    if (currentPrice !== lastPriceRef.current) {
      lastPriceRef.current = currentPrice;
      setHistory((prev) => {
        const newPoint = { price: currentPrice, timestamp: Date.now() };
        const updated = [...prev, newPoint];
        return updated.slice(-MAX_HISTORY);
      });
    }
  }, [currentPrice]);

  // Initialize with current price if empty
  useEffect(() => {
    if (history.length === 0) {
      setHistory([{ price: currentPrice, timestamp: Date.now() }]);
    }
  }, []);

  const minPrice = history.length > 0
    ? Math.min(...history.map(p => p.price))
    : currentPrice * 0.99;

  const maxPrice = history.length > 0
    ? Math.max(...history.map(p => p.price))
    : currentPrice * 1.01;

  // Add some padding to the range
  const range = maxPrice - minPrice || currentPrice * 0.01;
  const paddedMin = minPrice - range * 0.2;
  const paddedMax = maxPrice + range * 0.2;

  return {
    history,
    minPrice: paddedMin,
    maxPrice: paddedMax,
    currentPrice,
  };
}
