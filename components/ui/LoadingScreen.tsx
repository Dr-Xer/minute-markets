'use client';

import { motion } from 'framer-motion';
import { WoodpeckerMascot } from './WoodpeckerMascot';

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#0a0a0f] flex flex-col items-center justify-center gap-4">
      {/* Animated mascot */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          ease: 'easeInOut',
        }}
      >
        <WoodpeckerMascot size="lg" animate />
      </motion.div>

      {/* Brand text */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center"
      >
        <h1 className="text-2xl font-bold">
          <span className="text-emerald-400">Tap</span>
          <span className="text-amber-400">Tap</span>
          <span className="text-violet-400">Trade</span>
        </h1>
        <p className="text-sm text-muted">Loading...</p>
      </motion.div>

      {/* Loading bar */}
      <motion.div className="w-48 h-1 bg-white/10 rounded-full overflow-hidden">
        <motion.div
          className="h-full gradient-accent"
          initial={{ x: '-100%' }}
          animate={{ x: '100%' }}
          transition={{
            repeat: Infinity,
            duration: 1,
            ease: 'easeInOut',
          }}
        />
      </motion.div>
    </div>
  );
}
