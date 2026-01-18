'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Zap, Trophy, Flame, ChevronDown, RefreshCw, X } from 'lucide-react';
import { usePoolStore } from '@/stores/poolStore';
import { useMockPrice } from '@/hooks/useMockPrice';
import { usePriceHistory } from '@/hooks/usePriceHistory';
import { Bet } from '@/types';
import { formatUSD, formatPrice, cn } from '@/lib/utils';
import { MARKETS, ROUND_DURATION } from '@/lib/constants';
import { WoodpeckerMascot } from '@/components/ui/WoodpeckerMascot';

// Hook to calculate bet status and profit
function useBetStatus(bet: Bet) {
  const round = usePoolStore((s) => s.rounds[bet.asset]);
  const { price } = useMockPrice(bet.asset);

  const priceDiff = price - round.entryPrice;
  const pnlPercent = (priceDiff / round.entryPrice) * 100;
  const isWinning =
    (bet.direction === 'UP' && priceDiff > 0) ||
    (bet.direction === 'DOWN' && priceDiff < 0);

  const effectiveProfit = isWinning ? Math.abs(pnlPercent) : -Math.abs(pnlPercent);

  return { isWinning, effectiveProfit };
}

// Component to track bet status
function BetStatusTracker({
  bet,
  onStatusChange
}: {
  bet: Bet;
  onStatusChange: (id: string, isWinning: boolean, profit: number) => void
}) {
  const { isWinning, effectiveProfit } = useBetStatus(bet);

  useEffect(() => {
    onStatusChange(bet.id, isWinning, effectiveProfit);
  }, [bet.id, isWinning, effectiveProfit, onStatusChange]);

  return null;
}

// Mini gauge for cards
function MiniGauge({
  value,
  color,
  glowColor,
}: {
  value: number;
  color: string;
  glowColor: string;
}) {
  const size = 90;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI * 1.5;
  const offset = circumference - value * circumference;

  return (
    <svg width={size} height={size * 0.75} className="transform -rotate-[135deg]">
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="rgba(255,255,255,0.1)"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={circumference * 0.25}
      />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        initial={{ strokeDashoffset: circumference }}
        animate={{ strokeDashoffset: offset }}
        style={{ filter: `drop-shadow(0 0 6px ${glowColor})` }}
      />
    </svg>
  );
}

// Smooth SVG Chart component
function SmoothChart({
  prices,
  entryPrice,
  isWinning,
  height = 160,
}: {
  prices: number[];
  entryPrice: number;
  isWinning: boolean;
  height?: number;
}) {
  if (prices.length < 2) return null;

  const width = 420;
  const padding = { top: 15, right: 15, bottom: 15, left: 15 };
  const chartWidth = width - padding.left - padding.right;
  const chartHeight = height - padding.top - padding.bottom;

  // Calculate bounds
  const allPrices = [...prices, entryPrice];
  const minPrice = Math.min(...allPrices);
  const maxPrice = Math.max(...allPrices);
  const priceRange = maxPrice - minPrice || 1;
  const pricePadding = priceRange * 0.1;
  const yMin = minPrice - pricePadding;
  const yMax = maxPrice + pricePadding;
  const yRange = yMax - yMin;

  // Generate points
  const points = prices.map((price, i) => {
    const x = padding.left + (i / (prices.length - 1)) * chartWidth;
    const y = padding.top + chartHeight - ((price - yMin) / yRange) * chartHeight;
    return { x, y };
  });

  // Create smooth curve using cardinal spline
  const createSmoothPath = (pts: { x: number; y: number }[]) => {
    if (pts.length < 2) return '';

    let path = `M ${pts[0].x} ${pts[0].y}`;

    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[Math.max(0, i - 1)];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[Math.min(pts.length - 1, i + 2)];

      const tension = 0.3;
      const cp1x = p1.x + (p2.x - p0.x) * tension;
      const cp1y = p1.y + (p2.y - p0.y) * tension;
      const cp2x = p2.x - (p3.x - p1.x) * tension;
      const cp2y = p2.y - (p3.y - p1.y) * tension;

      path += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }

    return path;
  };

  const linePath = createSmoothPath(points);
  const areaPath = `${linePath} L ${points[points.length - 1].x} ${height - padding.bottom} L ${points[0].x} ${height - padding.bottom} Z`;
  const entryY = padding.top + chartHeight - ((entryPrice - yMin) / yRange) * chartHeight;

  const gradientId = `gradient-${isWinning ? 'win' : 'lose'}`;
  const lineColor = isWinning ? '#10b981' : '#f43f5e';
  const glowColor = isWinning ? 'rgba(16, 185, 129, 0.5)' : 'rgba(244, 63, 94, 0.5)';

  return (
    <svg width={width} height={height} className="overflow-visible">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0.3" />
          <stop offset="100%" stopColor={lineColor} stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Entry price line */}
      <line
        x1={padding.left}
        y1={entryY}
        x2={width - padding.right}
        y2={entryY}
        stroke="rgba(255,255,255,0.2)"
        strokeWidth="2"
        strokeDasharray="6 6"
      />
      <text
        x={width - padding.right - 4}
        y={entryY - 6}
        fill="rgba(255,255,255,0.4)"
        fontSize="12"
        textAnchor="end"
      >
        Entry
      </text>

      {/* Area fill */}
      <motion.path
        d={areaPath}
        fill={`url(#${gradientId})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
      />

      {/* Line */}
      <motion.path
        d={linePath}
        fill="none"
        stroke={lineColor}
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ filter: `drop-shadow(0 0 6px ${glowColor})` }}
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
      />

      {/* Current price dot */}
      <motion.circle
        cx={points[points.length - 1].x}
        cy={points[points.length - 1].y}
        r="6"
        fill={lineColor}
        style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ delay: 0.5 }}
      />
      <motion.circle
        cx={points[points.length - 1].x}
        cy={points[points.length - 1].y}
        r="12"
        fill={lineColor}
        opacity="0.3"
        initial={{ scale: 0 }}
        animate={{ scale: [1, 1.5, 1] }}
        transition={{ delay: 0.5, repeat: Infinity, duration: 1.5 }}
      />
    </svg>
  );
}

function BetCard({ bet }: { bet: Bet }) {
  const round = usePoolStore((s) => s.rounds[bet.asset]);
  const removeBet = usePoolStore((s) => s.removeBet);
  const rollOverBet = usePoolStore((s) => s.rollOverBet);
  const { price } = useMockPrice(bet.asset);
  const { history } = usePriceHistory(price);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showRollover, setShowRollover] = useState(false);

  useEffect(() => {
    const update = () => {
      const remaining = Math.max(0, round.endTime - Date.now());
      setTimeLeft(remaining);

      // Show rollover prompt when timer ends
      if (remaining === 0 && !showRollover) {
        setShowRollover(true);
      }
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [round.endTime, showRollover]);

  const handleRollOver = (e: React.MouseEvent) => {
    e.stopPropagation();
    rollOverBet(bet.id, price);
  };

  const handleDismiss = (e: React.MouseEvent) => {
    e.stopPropagation();
    removeBet(bet.id);
  };

  const market = MARKETS[bet.asset];
  const priceDiff = price - round.entryPrice;
  const pnlPercent = (priceDiff / round.entryPrice) * 100;
  const isWinning =
    (bet.direction === 'UP' && priceDiff > 0) ||
    (bet.direction === 'DOWN' && priceDiff < 0);

  const timeProgress = 1 - timeLeft / ROUND_DURATION;
  const pnlGaugeValue = Math.max(0, Math.min(1, 0.5 + pnlPercent / 10));
  const priceHistory = history.map((p) => p.price);

  const formatTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      onClick={() => setIsExpanded(!isExpanded)}
      className={cn(
        'relative rounded-3xl p-6 overflow-hidden flex-shrink-0 cursor-pointer',
        isExpanded ? 'w-[480px]' : 'w-[440px]',
        'bg-gradient-to-br border-2 transition-all',
        isWinning
          ? 'from-emerald-500/20 via-emerald-500/10 to-transparent border-emerald-500/30'
          : 'from-rose-500/20 via-rose-500/10 to-transparent border-rose-500/30'
      )}
      style={{
        boxShadow: isWinning
          ? '0 0 30px rgba(16, 185, 129, 0.25)'
          : '0 0 30px rgba(244, 63, 94, 0.25)',
      }}
    >
      {/* Glossy overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

      {/* Header */}
      <div className="relative flex items-center gap-4 mb-4">
        <div
          className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
          style={{
            background: `linear-gradient(135deg, ${market.color}40, ${market.color}20)`,
          }}
        >
          {market.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <span className="font-bold text-xl">{bet.asset}</span>
            <span
              className={cn(
                'text-sm font-semibold px-3 py-1 rounded-full',
                bet.direction === 'UP'
                  ? 'bg-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/30 text-rose-300'
              )}
            >
              {bet.direction === 'UP' ? '↑ UP' : '↓ DOWN'}
            </span>
          </div>
          <div className="text-base text-muted mt-1">${formatPrice(price)}</div>
        </div>
        <motion.div
          key={pnlPercent.toFixed(2)}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          className={cn(
            'text-2xl font-bold',
            isWinning ? 'text-emerald-400' : 'text-rose-400'
          )}
        >
          {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%
        </motion.div>
        <motion.div
          animate={{ rotate: isExpanded ? 180 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronDown className="w-7 h-7 text-muted" />
        </motion.div>
      </div>

      {/* Expanded Chart */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="overflow-hidden mb-4"
          >
            <div className="bg-black/20 rounded-2xl p-4">
              <SmoothChart
                prices={priceHistory}
                entryPrice={round.entryPrice}
                isWinning={isWinning}
                height={180}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Gauges + Info */}
      <div className="relative flex items-center justify-between">
        <div className="flex items-center gap-3">
          <MiniGauge value={timeProgress} color="#fbbf24" glowColor="rgba(251,191,36,0.5)" />
          <div className="text-center">
            <Zap className="w-6 h-6 text-amber-400 mx-auto" />
            <div className="text-lg font-mono font-bold mt-1">{formatTime(timeLeft)}</div>
            <div className="text-xs text-muted">remaining</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <MiniGauge
            value={pnlGaugeValue}
            color={isWinning ? '#10b981' : '#f43f5e'}
            glowColor={isWinning ? 'rgba(16,185,129,0.5)' : 'rgba(244,63,94,0.5)'}
          />
          <div className="text-center">
            {isWinning ? (
              <Trophy className="w-6 h-6 text-emerald-400 mx-auto" />
            ) : (
              <Flame className="w-6 h-6 text-rose-400 mx-auto" />
            )}
            <div className={cn('text-lg font-bold mt-1', isWinning ? 'text-emerald-400' : 'text-rose-400')}>
              {formatUSD(bet.potentialPayout)}
            </div>
            <div className="text-xs text-muted">{isWinning ? 'potential win' : 'at risk'}</div>
          </div>
        </div>
      </div>

      {/* Decorative orb */}
      <div
        className="absolute -top-8 -right-8 w-32 h-32 rounded-full blur-3xl opacity-30"
        style={{ background: isWinning ? '#10b981' : '#f43f5e' }}
      />

      {/* Rollover Overlay */}
      {showRollover && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-3xl flex flex-col items-center justify-center p-6 z-10"
          onClick={(e) => e.stopPropagation()}
        >
          <div className={cn(
            'text-3xl font-bold mb-2',
            isWinning ? 'text-emerald-400' : 'text-rose-400'
          )}>
            {isWinning ? 'Winner!' : 'Better luck next time'}
          </div>
          <div className={cn(
            'text-xl font-semibold mb-6',
            isWinning ? 'text-emerald-300' : 'text-rose-300'
          )}>
            {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%
          </div>

          <p className="text-white/70 text-sm mb-6 text-center">
            Roll over to restart with same bet?
          </p>

          <div className="flex gap-4">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRollOver}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-500 to-violet-600 text-white font-semibold shadow-lg"
            >
              <RefreshCw className="w-5 h-5" />
              Roll Over
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleDismiss}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/10 text-white/70 font-semibold hover:bg-white/20"
            >
              <X className="w-5 h-5" />
              Close
            </motion.button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export function BetsList() {
  const activeBets = usePoolStore((s) => s.activeBets);
  const rounds = usePoolStore((s) => s.rounds);
  const [betStatuses, setBetStatuses] = useState<Record<string, { isWinning: boolean; profit: number }>>({});
  const [tipHat, setTipHat] = useState(false);

  // Track when any round ends to trigger hat tip
  useEffect(() => {
    if (activeBets.length === 0) return;

    const checkRoundEnd = () => {
      const now = Date.now();
      for (const bet of activeBets) {
        const round = rounds[bet.asset];
        const timeLeft = round.endTime - now;
        if (timeLeft <= 100 && timeLeft > -1000) {
          setTipHat(true);
          setTimeout(() => setTipHat(false), 1500);
          return;
        }
      }
    };

    const interval = setInterval(checkRoundEnd, 100);
    return () => clearInterval(interval);
  }, [activeBets, rounds]);

  // Calculate mood based on majority of bets winning/losing
  const mood = useMemo(() => {
    const statuses = Object.values(betStatuses);
    if (statuses.length === 0) return 'neutral';
    const winningCount = statuses.filter(s => s.isWinning).length;
    const losingCount = statuses.length - winningCount;
    if (winningCount > losingCount) return 'happy';
    if (losingCount > winningCount) return 'sad';
    return 'neutral';
  }, [betStatuses]);

  // Find the index of the bet with max profit (only if in profit)
  const { maxProfitIndex, hasProfit } = useMemo(() => {
    if (activeBets.length === 0) return { maxProfitIndex: 0, hasProfit: false };

    let maxProfit = -Infinity;
    let maxIndex = 0;
    let anyInProfit = false;

    activeBets.forEach((bet, index) => {
      const status = betStatuses[bet.id];
      if (status) {
        if (status.profit > 0) anyInProfit = true;
        if (status.profit > maxProfit) {
          maxProfit = status.profit;
          maxIndex = index;
        }
      }
    });

    return { maxProfitIndex: maxIndex, hasProfit: anyInProfit };
  }, [activeBets, betStatuses]);

  const centerIndex = (activeBets.length - 1) / 2;

  const handleStatusChange = useCallback((id: string, isWinning: boolean, profit: number) => {
    setBetStatuses((prev) => ({ ...prev, [id]: { isWinning, profit } }));
  }, []);

  if (activeBets.length === 0) {
    return null;
  }

  return (
    <div className="relative">
      {/* Hidden trackers */}
      {activeBets.map((bet) => (
        <BetStatusTracker key={`tracker-${bet.id}`} bet={bet} onStatusChange={handleStatusChange} />
      ))}

      {/* Bird row */}
      <div className="flex justify-center mb-6">
        <div
          className="flex gap-6"
          style={{ width: `${activeBets.length * 440 + (activeBets.length - 1) * 24}px` }}
        >
          {activeBets.map((_, index) => (
            <div key={index} className="w-[440px] h-16 flex items-center justify-center">
              {index === (hasProfit ? maxProfitIndex : Math.floor(centerIndex)) && (
                <motion.div
                  layoutId="betslist-bird"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{
                    layout: { type: "spring", stiffness: 80, damping: 20 },
                  }}
                  className="scale-[2]"
                >
                  <WoodpeckerMascot size="lg" animate mood={mood} tipHat={tipHat} />
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Cards */}
      <div className="flex gap-6 overflow-x-auto snap-x snap-mandatory">
        <AnimatePresence mode="popLayout">
          {activeBets.map((bet, index) => (
            <div key={bet.id} className="snap-center relative">
              {/* Highlight for max profit card */}
              {hasProfit && index === maxProfitIndex && (
                <motion.div
                  layoutId="betslist-highlight"
                  className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-400/30 via-emerald-400/30 to-amber-400/30"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ filter: 'blur(8px)' }}
                />
              )}
              <BetCard bet={bet} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
