'use client';

import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface LiveChartProps {
  priceHistory: number[];
  entryPrice: number;
  direction: 'UP' | 'DOWN';
  className?: string;
}

export function LiveChart({
  priceHistory,
  entryPrice,
  direction,
  className,
}: LiveChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || priceHistory.length < 2) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Get device pixel ratio for sharp rendering
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();

    // Set canvas size accounting for device pixel ratio
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    const width = rect.width;
    const height = rect.height;
    const padding = { top: 20, right: 10, bottom: 20, left: 10 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Calculate price range
    const allPrices = [...priceHistory, entryPrice];
    const minPrice = Math.min(...allPrices);
    const maxPrice = Math.max(...allPrices);
    const priceRange = maxPrice - minPrice || 1;
    const pricePadding = priceRange * 0.1;

    const yMin = minPrice - pricePadding;
    const yMax = maxPrice + pricePadding;
    const yRange = yMax - yMin;

    // Helper to convert price to Y coordinate
    const priceToY = (price: number) => {
      return padding.top + chartHeight - ((price - yMin) / yRange) * chartHeight;
    };

    // Helper to convert index to X coordinate
    const indexToX = (index: number) => {
      return padding.left + (index / (priceHistory.length - 1)) * chartWidth;
    };

    // Draw entry price line (dashed)
    const entryY = priceToY(entryPrice);
    ctx.beginPath();
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
    ctx.lineWidth = 1;
    ctx.moveTo(padding.left, entryY);
    ctx.lineTo(width - padding.right, entryY);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw "Entry" label
    ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.font = '10px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText('Entry', width - padding.right - 5, entryY - 5);

    // Create gradient for area fill
    const currentPrice = priceHistory[priceHistory.length - 1];
    const isWinning =
      (direction === 'UP' && currentPrice > entryPrice) ||
      (direction === 'DOWN' && currentPrice < entryPrice);

    const gradientColor = isWinning
      ? { r: 16, g: 185, b: 129 } // emerald
      : { r: 244, g: 63, b: 94 }; // rose

    const gradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    gradient.addColorStop(0, `rgba(${gradientColor.r}, ${gradientColor.g}, ${gradientColor.b}, 0.3)`);
    gradient.addColorStop(1, `rgba(${gradientColor.r}, ${gradientColor.g}, ${gradientColor.b}, 0)`);

    // Draw area fill
    ctx.beginPath();
    ctx.moveTo(indexToX(0), height - padding.bottom);
    priceHistory.forEach((price, i) => {
      ctx.lineTo(indexToX(i), priceToY(price));
    });
    ctx.lineTo(indexToX(priceHistory.length - 1), height - padding.bottom);
    ctx.closePath();
    ctx.fillStyle = gradient;
    ctx.fill();

    // Draw price line
    ctx.beginPath();
    ctx.strokeStyle = isWinning
      ? 'rgb(16, 185, 129)' // emerald
      : 'rgb(244, 63, 94)'; // rose
    ctx.lineWidth = 2;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    priceHistory.forEach((price, i) => {
      const x = indexToX(i);
      const y = priceToY(price);
      if (i === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }
    });
    ctx.stroke();

    // Draw current price dot with glow
    const lastX = indexToX(priceHistory.length - 1);
    const lastY = priceToY(currentPrice);

    // Glow effect
    ctx.beginPath();
    ctx.arc(lastX, lastY, 8, 0, Math.PI * 2);
    ctx.fillStyle = isWinning
      ? 'rgba(16, 185, 129, 0.3)'
      : 'rgba(244, 63, 94, 0.3)';
    ctx.fill();

    // Dot
    ctx.beginPath();
    ctx.arc(lastX, lastY, 4, 0, Math.PI * 2);
    ctx.fillStyle = isWinning
      ? 'rgb(16, 185, 129)'
      : 'rgb(244, 63, 94)';
    ctx.fill();

  }, [priceHistory, entryPrice, direction]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn('relative w-full', className)}
    >
      <canvas
        ref={canvasRef}
        className="w-full h-full"
        style={{ width: '100%', height: '100%' }}
      />
    </motion.div>
  );
}
