'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { Asset } from '@/types';
import { INITIAL_PRICES, PRICE_VOLATILITY } from '@/lib/constants';

interface PriceData {
  price: number;
  previousPrice: number;
  change24h: number;
}

export function useMockPrice(asset: Asset) {
  const [data, setData] = useState<PriceData>({
    price: INITIAL_PRICES[asset],
    previousPrice: INITIAL_PRICES[asset],
    change24h: (Math.random() - 0.5) * 10,
  });

  const priceRef = useRef(INITIAL_PRICES[asset]);

  useEffect(() => {
    const volatility = PRICE_VOLATILITY[asset];

    const interval = setInterval(() => {
      const change = (Math.random() - 0.5) * volatility * 2;
      const newPrice = Math.max(priceRef.current + change, priceRef.current * 0.9);
      priceRef.current = newPrice;

      setData((prev) => ({
        price: newPrice,
        previousPrice: prev.price,
        change24h: prev.change24h + (Math.random() - 0.5) * 0.1,
      }));
    }, 500);

    return () => clearInterval(interval);
  }, [asset]);

  const getPrice = useCallback(() => priceRef.current, []);

  return { ...data, getPrice };
}

export function useMockPrices() {
  const btc = useMockPrice('BTC');
  const eth = useMockPrice('ETH');
  const sol = useMockPrice('SOL');

  return {
    BTC: btc,
    ETH: eth,
    SOL: sol,
  };
}
