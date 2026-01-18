'use client';

import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

interface WoodpeckerMascotProps {
  size?: 'sm' | 'md' | 'lg';
  animate?: boolean;
  mood?: 'happy' | 'sad' | 'neutral';
  tipHat?: boolean;
  className?: string;
}

export function WoodpeckerMascot({
  size = 'md',
  animate = true,
  mood = 'neutral',
  tipHat = false,
  className,
}: WoodpeckerMascotProps) {
  const sizeClasses = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-12 h-12',
  };

  // Eye positions based on mood
  const eyeY = mood === 'sad' ? 17 : 16;
  const pupilY = mood === 'sad' ? 17 : 16;
  const shineY = mood === 'sad' ? 16 : 15;

  return (
    <motion.svg
      viewBox="0 -16 64 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn(sizeClasses[size], className)}
      animate={animate && !tipHat ? { rotate: mood === 'happy' ? [0, -8, 0, 8, 0] : mood === 'sad' ? [0, -2, 0, 2, 0] : [0, -5, 0, 5, 0] } : undefined}
      transition={animate && !tipHat ? { repeat: Infinity, duration: mood === 'happy' ? 0.4 : mood === 'sad' ? 1 : 0.5, repeatDelay: mood === 'happy' ? 1 : mood === 'sad' ? 3 : 2 } : undefined}
    >
      {/* Body */}
      <ellipse cx="32" cy="38" rx="14" ry="18" fill="#4ADE80" />

      {/* Belly */}
      <ellipse cx="32" cy="42" rx="9" ry="12" fill="#86EFAC" />

      {/* Head */}
      <circle cx="32" cy="18" r="12" fill="#4ADE80" />

      {/* Red crest - hidden under hat */}
      <path
        d="M28 6 Q32 2 36 6 Q38 10 36 14 Q32 12 28 14 Q26 10 28 6Z"
        fill="#EF4444"
      />

      {/* Top Hat */}
      <motion.g
        animate={tipHat ? {
          rotate: [0, -30, -30, 0],
          x: [0, -8, -8, 0],
          y: [0, -4, -4, 0],
        } : { rotate: 0, x: 0, y: 0 }}
        transition={tipHat ? {
          duration: 1.2,
          times: [0, 0.3, 0.7, 1],
          ease: "easeInOut"
        } : undefined}
        style={{ originX: '32px', originY: '10px' }}
      >
        {/* Hat brim */}
        <ellipse cx="32" cy="4" rx="14" ry="3" fill="#1a1a2e" />
        {/* Hat body */}
        <rect x="22" y="-12" width="20" height="16" rx="2" fill="#1a1a2e" />
        {/* Hat band */}
        <rect x="22" y="-1" width="20" height="3" fill="#8B5CF6" />
        {/* Hat top */}
        <ellipse cx="32" cy="-12" rx="10" ry="2" fill="#2d2d4a" />
        {/* Hat shine */}
        <path d="M25 -8 L27 -8 L27 0 L25 0 Z" fill="rgba(255,255,255,0.1)" />
      </motion.g>

      {/* Eyebrows for sad mood */}
      {mood === 'sad' && (
        <>
          <path d="M24 12 L30 14" stroke="#1a1a2e" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M40 12 L34 14" stroke="#1a1a2e" strokeWidth="1.5" strokeLinecap="round" />
        </>
      )}

      {/* Eye whites - smaller when sad */}
      <circle cx="28" cy={eyeY} r={mood === 'sad' ? 3.5 : mood === 'happy' ? 4.5 : 4} fill="white" />
      <circle cx="36" cy={eyeY} r={mood === 'sad' ? 3.5 : mood === 'happy' ? 4.5 : 4} fill="white" />

      {/* Pupils */}
      <circle cx="29" cy={pupilY} r={mood === 'happy' ? 2.5 : 2} fill="#1a1a2e" />
      <circle cx="37" cy={pupilY} r={mood === 'happy' ? 2.5 : 2} fill="#1a1a2e" />

      {/* Eye shine */}
      <circle cx="28" cy={shineY} r={mood === 'happy' ? 1.5 : 1} fill="white" />
      <circle cx="36" cy={shineY} r={mood === 'happy' ? 1.5 : 1} fill="white" />

      {/* Happy sparkles */}
      {mood === 'happy' && (
        <>
          <circle cx="20" cy="10" r="1.5" fill="#FCD34D" />
          <circle cx="44" cy="10" r="1.5" fill="#FCD34D" />
          <circle cx="18" cy="18" r="1" fill="#FCD34D" />
          <circle cx="46" cy="18" r="1" fill="#FCD34D" />
        </>
      )}

      {/* Sad tear */}
      {mood === 'sad' && (
        <ellipse cx="38" cy="22" rx="1" ry="2" fill="#60A5FA" />
      )}

      {/* Beak */}
      <path
        d="M32 20 L44 22 L32 24 Z"
        fill="#FCD34D"
      />
      <path
        d="M32 22 L44 22 L32 24 Z"
        fill="#F59E0B"
      />

      {/* Mouth - happy smile, sad frown */}
      {mood === 'happy' && (
        <path d="M28 26 Q32 29 36 26" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      )}
      {mood === 'sad' && (
        <path d="M28 28 Q32 25 36 28" stroke="#22C55E" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      )}

      {/* Wing */}
      <ellipse cx="24" cy="38" rx="6" ry="10" fill="#22C55E" />

      {/* Tail feathers - droopy when sad */}
      <path
        d={mood === 'sad'
          ? "M26 54 L20 60 L26 56 L30 58 L32 56 L34 58 L38 56 L44 60 L38 54"
          : "M26 54 L22 62 L26 58 L30 64 L32 58 L34 64 L38 58 L42 62 L38 54"
        }
        fill="#22C55E"
      />

      {/* Feet */}
      <path d="M28 54 L26 58 M28 54 L28 58 M28 54 L30 58" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
      <path d="M36 54 L34 58 M36 54 L36 58 M36 54 L38 58" stroke="#F59E0B" strokeWidth="2" strokeLinecap="round" />
    </motion.svg>
  );
}
