'use client';

import { useEffect, useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Zap, Trophy, Flame, RefreshCw, X } from 'lucide-react';
import { usePoolStore } from '@/stores/poolStore';
import { useMockPrice } from '@/hooks/useMockPrice';
import { Bet, Asset } from '@/types';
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

  // Effective profit (positive if winning in the right direction)
  const effectiveProfit = isWinning ? Math.abs(pnlPercent) : -Math.abs(pnlPercent);

  return { isWinning, effectiveProfit };
}

// Component to track bet status for mood calculation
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

interface GaugeProps {
  value: number; // 0 to 1
  size?: number;
  strokeWidth?: number;
  color: string;
  glowColor: string;
  label: string;
  displayValue: string;
  icon?: React.ReactNode;
}

function Gauge({
  value,
  size = 120,
  strokeWidth = 10,
  color,
  glowColor,
  label,
  displayValue,
  icon,
}: GaugeProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * Math.PI * 1.5; // 270 degree arc
  const offset = circumference - value * circumference;

  return (
    <div className="relative flex flex-col items-center">
      <svg width={size} height={size * 0.85} className="transform -rotate-[135deg]">
        {/* Background arc */}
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
        {/* Value arc with glow */}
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
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            filter: `drop-shadow(0 0 8px ${glowColor})`,
          }}
        />
        {/* Tick marks */}
        {[0, 0.25, 0.5, 0.75, 1].map((tick, i) => {
          const angle = -135 + tick * 270;
          const rad = (angle * Math.PI) / 180;
          const x1 = size / 2 + (radius - 15) * Math.cos(rad);
          const y1 = size / 2 + (radius - 15) * Math.sin(rad);
          const x2 = size / 2 + (radius - 8) * Math.cos(rad);
          const y2 = size / 2 + (radius - 8) * Math.sin(rad);
          return (
            <line
              key={i}
              x1={x1}
              y1={y1}
              x2={x2}
              y2={y2}
              stroke="rgba(255,255,255,0.3)"
              strokeWidth={2}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      {/* Center content */}
      <div className="absolute inset-0 flex flex-col items-center justify-center pt-2">
        {icon && <div className="mb-1">{icon}</div>}
        <motion.div
          key={displayValue}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          className="text-xl font-bold"
          style={{ color }}
        >
          {displayValue}
        </motion.div>
        <div className="text-xs text-muted">{label}</div>
      </div>
    </div>
  );
}

interface BetGaugeCardProps {
  bet: Bet;
}

function BetGaugeCard({ bet }: BetGaugeCardProps) {
  const round = usePoolStore((s) => s.rounds[bet.asset]);
  const removeBet = usePoolStore((s) => s.removeBet);
  const rollOverBet = usePoolStore((s) => s.rollOverBet);
  const { price } = useMockPrice(bet.asset);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showRollover, setShowRollover] = useState(false);

  // Update time left every second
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

  const market = MARKETS[bet.asset];
  const priceDiff = price - round.entryPrice;
  const pnlPercent = (priceDiff / round.entryPrice) * 100;
  const isWinning =
    (bet.direction === 'UP' && priceDiff > 0) ||
    (bet.direction === 'DOWN' && priceDiff < 0);

  // Time progress (0 to 1, where 1 is complete)
  const timeProgress = 1 - timeLeft / ROUND_DURATION;

  // P/L gauge value (center at 0.5, range from -5% to +5%)
  const pnlGaugeValue = Math.max(0, Math.min(1, 0.5 + pnlPercent / 10));

  const formatTime = (ms: number) => {
    const totalSeconds = Math.ceil(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const handleRollOver = () => {
    rollOverBet(bet.id, price);
  };

  const handleDismiss = () => {
    removeBet(bet.id);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        'relative rounded-2xl p-3 overflow-hidden flex-shrink-0',
        'bg-gradient-to-br w-[280px]',
        isWinning
          ? 'from-emerald-500/20 via-emerald-500/10 to-transparent'
          : 'from-rose-500/20 via-rose-500/10 to-transparent',
        'border-2',
        isWinning ? 'border-emerald-500/30' : 'border-rose-500/30'
      )}
      style={{
        boxShadow: isWinning
          ? '0 0 20px rgba(16, 185, 129, 0.2), inset 0 0 20px rgba(16, 185, 129, 0.1)'
          : '0 0 20px rgba(244, 63, 94, 0.2), inset 0 0 20px rgba(244, 63, 94, 0.1)',
      }}
    >
      {/* Glossy overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

      {/* Header row */}
      <div className="relative flex items-center gap-2 mb-3">
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center text-lg"
          style={{
            background: `linear-gradient(135deg, ${market.color}40, ${market.color}20)`,
            boxShadow: `0 2px 10px ${market.color}30`,
          }}
        >
          {market.icon}
        </div>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="font-bold">{bet.asset}</span>
            <span
              className={cn(
                'text-[10px] font-semibold px-1.5 py-0.5 rounded-full',
                bet.direction === 'UP'
                  ? 'bg-emerald-500/30 text-emerald-300'
                  : 'bg-rose-500/30 text-rose-300'
              )}
            >
              {bet.direction === 'UP' ? '↑' : '↓'}
            </span>
          </div>
          <div className="text-xs text-muted">${formatPrice(price)}</div>
        </div>
        <motion.div
          key={pnlPercent.toFixed(2)}
          initial={{ scale: 1.2 }}
          animate={{ scale: 1 }}
          className={cn(
            'text-lg font-bold',
            isWinning ? 'text-emerald-400' : 'text-rose-400'
          )}
        >
          {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%
        </motion.div>
      </div>

      {/* Gauges row */}
      <div className="relative flex justify-center items-center gap-2">
        {/* Time Gauge */}
        <Gauge
          value={timeProgress}
          size={80}
          strokeWidth={6}
          color="#fbbf24"
          glowColor="rgba(251, 191, 36, 0.5)"
          label="Time"
          displayValue={formatTime(timeLeft)}
          icon={<Zap className="w-3 h-3 text-amber-400" />}
        />

        {/* Profit/Loss Gauge */}
        <Gauge
          value={pnlGaugeValue}
          size={80}
          strokeWidth={6}
          color={isWinning ? '#10b981' : '#f43f5e'}
          glowColor={isWinning ? 'rgba(16, 185, 129, 0.5)' : 'rgba(244, 63, 94, 0.5)'}
          label={isWinning ? 'Profit' : 'Loss'}
          displayValue={formatUSD(bet.potentialPayout)}
          icon={
            isWinning ? (
              <Trophy className="w-3 h-3 text-emerald-400" />
            ) : (
              <Flame className="w-3 h-3 text-rose-400" />
            )
          }
        />
      </div>

      {/* Decorative orbs */}
      <div
        className="absolute -top-6 -right-6 w-20 h-20 rounded-full blur-2xl opacity-30"
        style={{ background: isWinning ? '#10b981' : '#f43f5e' }}
      />

      {/* Rollover Overlay */}
      {showRollover && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="absolute inset-0 bg-black/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center p-4 z-10"
        >
          <div className={cn(
            'text-2xl font-bold mb-1',
            isWinning ? 'text-emerald-400' : 'text-rose-400'
          )}>
            {isWinning ? 'Winner!' : 'Better luck next time'}
          </div>
          <div className={cn(
            'text-lg font-semibold mb-4',
            isWinning ? 'text-emerald-300' : 'text-rose-300'
          )}>
            {pnlPercent >= 0 ? '+' : ''}{pnlPercent.toFixed(2)}%
          </div>

          <p className="text-white/70 text-sm mb-4 text-center">
            Roll over to restart with same bet?
          </p>

          <div className="flex gap-3">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleRollOver}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-500 to-violet-600 text-white font-semibold shadow-lg"
            >
              <RefreshCw className="w-4 h-4" />
              Roll Over
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleDismiss}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 text-white/70 font-semibold hover:bg-white/20"
            >
              <X className="w-4 h-4" />
              Close
            </motion.button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}

export function BetsDashboard() {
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
        // When a round ends (within 100ms of end time)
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

  // Calculate center position for when no card is in profit
  const centerIndex = (activeBets.length - 1) / 2;

  const handleStatusChange = useCallback((id: string, isWinning: boolean, profit: number) => {
    setBetStatuses((prev) => ({ ...prev, [id]: { isWinning, profit } }));
  }, []);

  return (
    <div className="flex flex-col h-full p-4">
      {/* Hidden trackers to monitor bet statuses */}
      {activeBets.map((bet) => (
        <BetStatusTracker key={`tracker-${bet.id}`} bet={bet} onStatusChange={handleStatusChange} />
      ))}

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-2"
      >
        <h2 className="text-xl font-bold bg-gradient-to-r from-emerald-400 via-amber-400 to-violet-400 bg-clip-text text-transparent">
          All Bets Active!
        </h2>
        <p className="text-muted text-xs">Watch your positions race to the finish</p>
      </motion.div>

      {/* Cards - centered with bird above max profit card */}
      <div className="flex-1 flex flex-col items-center justify-center overflow-visible">
        {/* Bird row - separate from cards for proper positioning */}
        <div className="flex justify-center mb-6 w-full">
          <div
            className="flex gap-4"
            style={{ width: `${activeBets.length * 280 + (activeBets.length - 1) * 16}px` }}
          >
            {activeBets.map((_, index) => (
              <div key={index} className="w-[280px] h-16 flex items-center justify-center">
                {index === (hasProfit ? maxProfitIndex : Math.floor(centerIndex)) && (
                  <motion.div
                    layoutId="bird"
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

        {/* Cards container */}
        <div className="flex gap-4 justify-center">
          {activeBets.map((bet, index) => (
            <motion.div
              key={bet.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.1 }}
              className="relative"
            >
              {/* Highlight for max profit card (only when in profit) */}
              {hasProfit && index === maxProfitIndex && (
                <motion.div
                  layoutId="maxProfitHighlight"
                  className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-amber-400/30 via-emerald-400/30 to-amber-400/30"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  style={{ filter: 'blur(8px)' }}
                />
              )}
              <BetGaugeCard bet={bet} />
            </motion.div>
          ))}
        </div>
      </div>

      {/* Summary row */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="mt-2 flex justify-center gap-4 text-sm"
      >
        <div className="bg-white/5 rounded-xl px-4 py-2 text-center">
          <div className="text-xs text-muted">Total Bets</div>
          <div className="font-bold">{activeBets.length}</div>
        </div>
        <div className="bg-white/5 rounded-xl px-4 py-2 text-center">
          <div className="text-xs text-muted">Total Staked</div>
          <div className="font-bold text-amber-400">
            {formatUSD(activeBets.reduce((sum, b) => sum + b.amount, 0))}
          </div>
        </div>
        <div className="bg-emerald-500/10 rounded-xl px-4 py-2 text-center">
          <div className="text-xs text-muted">Max Potential</div>
          <div className="font-bold text-emerald-400">
            {formatUSD(activeBets.reduce((sum, b) => sum + b.potentialPayout, 0))}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
