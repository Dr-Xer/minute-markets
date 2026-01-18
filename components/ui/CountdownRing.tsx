'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { formatTimeRemaining } from '@/lib/utils';

interface CountdownRingProps {
  remaining: number;  // Remaining time in seconds
  total: number;      // Total time in seconds
  size?: number;
  strokeWidth?: number;
  showMinutes?: boolean;  // Show as MM:SS instead of just seconds
  className?: string;
}

export function CountdownRing({
  remaining,
  total,
  size = 120,
  strokeWidth = 6,
  showMinutes = false,
  className,
}: CountdownRingProps) {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  const progress = remaining / total;
  const offset = circumference * (1 - progress);

  const getColor = () => {
    if (progress > 0.5) return '#22c55e';
    if (progress > 0.25) return '#f59e0b';
    return '#ef4444';
  };

  const displayTime = showMinutes
    ? formatTimeRemaining(remaining * 1000)
    : Math.ceil(remaining).toString();

  return (
    <div className={cn('relative', className)} style={{ width: size, height: size }}>
      {/* Background ring */}
      <svg className="absolute inset-0 -rotate-90" width={size} height={size}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(255,255,255,0.1)"
          strokeWidth={strokeWidth}
        />
      </svg>

      {/* Progress ring */}
      <svg className="absolute inset-0 -rotate-90" width={size} height={size}>
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={getColor()}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{
            filter: `drop-shadow(0 0 8px ${getColor()})`,
          }}
        />
      </svg>

      {/* Center content */}
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.span
          key={Math.floor(remaining)}
          initial={{ scale: 1.2, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className={cn(
            'font-bold tabular-nums',
            showMinutes ? 'text-2xl' : 'text-3xl'
          )}
          style={{ color: getColor() }}
        >
          {displayTime}
        </motion.span>
      </div>
    </div>
  );
}
