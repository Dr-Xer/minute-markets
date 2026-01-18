'use client';

import { motion } from 'framer-motion';
import { cn, triggerHaptic } from '@/lib/utils';

interface ChipSelectorProps<T extends number | string> {
  options: T[];
  value: T;
  onChange: (value: T) => void;
  formatLabel?: (value: T) => string;
  disabled?: boolean;
  className?: string;
}

export function ChipSelector<T extends number | string>({
  options,
  value,
  onChange,
  formatLabel = (v) => String(v),
  disabled = false,
  className,
}: ChipSelectorProps<T>) {
  return (
    <div className={cn('flex gap-2', className)}>
      {options.map((option) => {
        const isSelected = option === value;
        return (
          <motion.button
            key={String(option)}
            whileTap={{ scale: 0.95 }}
            onClick={() => {
              if (!disabled) {
                triggerHaptic('light');
                onChange(option);
              }
            }}
            disabled={disabled}
            className={cn(
              'relative px-4 py-2 rounded-xl font-semibold text-sm transition-all',
              'focus:outline-none',
              isSelected
                ? 'text-white'
                : 'text-white/60 hover:text-white/80 bg-white/5 hover:bg-white/10',
              disabled && 'opacity-50 cursor-not-allowed'
            )}
          >
            {isSelected && (
              <motion.div
                layoutId="chip-selector-active"
                className="absolute inset-0 gradient-accent rounded-xl"
                transition={{ type: 'spring', bounce: 0.2, duration: 0.4 }}
              />
            )}
            <span className="relative z-10">{formatLabel(option)}</span>
          </motion.button>
        );
      })}
    </div>
  );
}
