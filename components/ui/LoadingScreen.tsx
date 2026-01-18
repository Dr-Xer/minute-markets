'use client';

import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';

export function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#0a0a0f] flex flex-col items-center justify-center gap-4">
      {/* Animated logo */}
      <motion.div
        animate={{
          scale: [1, 1.1, 1],
        }}
        transition={{
          repeat: Infinity,
          duration: 1.5,
          ease: 'easeInOut',
        }}
        className="w-16 h-16 rounded-2xl gradient-accent flex items-center justify-center"
      >
        <TrendingUp className="w-8 h-8 text-white" />
      </motion.div>

      {/* Brand text */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="text-center"
      >
        <h1 className="text-2xl font-bold">Minute Markets</h1>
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
