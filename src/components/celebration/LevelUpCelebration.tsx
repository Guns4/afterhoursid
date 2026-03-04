/**
 * Level Up Celebration Component
 * Triggers confetti animation when user levels up
 */

"use client";

import { useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";
import { Trophy, Star, Sparkles } from "lucide-react";

interface LevelUpCelebrationProps {
  show: boolean;
  newLevel: number;
  oldLevel: number;
  xpEarned: number;
  onComplete?: () => void;
}

/**
 * Neon Cyberpunk color palette
 */
const NEON_COLORS = {
  primary: "#fbbf24",    // Amber 400
  secondary: "#f472b6",  // Pink 400
  tertiary: "#22d3ee",   // Cyan 400
  gold: "#eab308",       // Yellow 500
  purple: "#a855f7",     // Purple 500
};

export default function LevelUpCelebration({
  show,
  newLevel,
  oldLevel,
  xpEarned,
  onComplete,
}: LevelUpCelebrationProps) {
  const fireConfetti = useCallback(() => {
    const duration = 3000;
    const animationEnd = Date.now() + duration;

    // Create multiple emitter patterns
    const createEmitter = (x: number, y: number, color: string) => {
      const particleCount = 50;
      const spread = 70;
      
      confetti({
        particleCount,
        spread,
        origin: { x, y },
        colors: [color, NEON_COLORS.primary, NEON_COLORS.gold],
        shapes: ["circle", "square"],
        gravity: 0.8,
        drift: 0,
        ticks: 200,
        disableForReducedMotion: true,
      });
    };

    // Fire from multiple positions
    const interval = setInterval(() => {
      const timeLeft = animationEnd - Date.now();
      if (timeLeft <= 0) {
        clearInterval(interval);
        return;
      }

      // Left side
      createEmitter(0.1, 0.3, NEON_COLORS.primary);
      // Right side
      createEmitter(0.9, 0.3, NEON_COLORS.secondary);
      // Center
      createEmitter(0.5, 0.5, NEON_COLORS.tertiary);
    }, 200);

    // Final burst
    setTimeout(() => {
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { x: 0.5, y: 0.5 },
        colors: Object.values(NEON_COLORS),
        shapes: ["circle", "square", "star"],
        gravity: 0.5,
        ticks: 300,
      });
    }, duration - 500);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (show) {
      fireConfetti();
      
      // Call onComplete after animation
      const timeout = setTimeout(() => {
        onComplete?.();
      }, 4000);

      return () => clearTimeout(timeout);
    }
  }, [show, fireConfetti, onComplete]);

  // Get level title
  const getLevelTitle = (level: number): string => {
    if (level <= 3) return "Bronze";
    if (level <= 6) return "Silver";
    if (level <= 9) return "Gold";
    if (level <= 12) return "Platinum";
    if (level <= 15) return "Diamond";
    return "Legend";
  };

  const levelTitle = getLevelTitle(newLevel);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
          />

          {/* Content */}
          <motion.div
            initial={{ scale: 0, rotate: -10 }}
            animate={{ 
              scale: 1, 
              rotate: 0,
            }}
            exit={{ scale: 0, rotate: 10 }}
            transition={{ 
              type: "spring", 
              stiffness: 200, 
              damping: 15 
            }}
            className="relative z-10 text-center"
          >
            {/* Glow effect */}
            <div className="absolute inset-0 blur-3xl bg-amber-500/30 scale-150 animate-pulse" />

            {/* Main card */}
            <div className="relative bg-gradient-to-b from-zinc-900 to-black border-2 border-amber-500/50 rounded-3xl p-12 shadow-[0_0_60px_rgba(251,191,36,0.3)]">
              {/* Sparkles */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute top-4 left-4 text-amber-400"
              >
                <Sparkles className="w-6 h-6" />
              </motion.div>
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
                className="absolute top-4 right-4 text-pink-400"
              >
                <Sparkles className="w-6 h-6" />
              </motion.div>

              {/* Trophy */}
              <motion.div
                initial={{ y: -20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="mb-6"
              >
                <div className="w-24 h-24 mx-auto rounded-full bg-gradient-to-br from-amber-400 to-yellow-600 flex items-center justify-center shadow-lg shadow-amber-500/50">
                  <Trophy className="w-12 h-12 text-black" />
                </div>
              </motion.div>

              {/* Title */}
              <motion.h1
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.3 }}
                className="text-4xl font-black text-white mb-2"
              >
                LEVEL UP!
              </motion.h1>

              {/* Level change */}
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.4, type: "spring" }}
                className="flex items-center justify-center gap-4 mb-4"
              >
                <span className="text-2xl text-zinc-500 line-through">
                  {oldLevel}
                </span>
                <span className="text-4xl font-bold text-amber-400">→</span>
                <span className="text-5xl font-black bg-gradient-to-r from-amber-400 to-yellow-500 bg-clip-text text-transparent">
                  {newLevel}
                </span>
              </motion.div>

              {/* Level title */}
              <motion.p
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.5 }}
                className="text-xl font-semibold text-amber-400 mb-6"
              >
                {levelTitle} Rank Achieved! ✨
              </motion.p>

              {/* XP earned */}
              <motion.div
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.6 }}
                className="flex items-center justify-center gap-2 text-amber-300"
              >
                <Star className="w-5 h-5 fill-amber-300" />
                <span className="text-lg font-bold">
                  +{xpEarned} XP
                </span>
              </motion.div>

              {/* Close button */}
              <motion.button
                initial={{ y: 10, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 0.7 }}
                onClick={onComplete}
                className="mt-8 px-8 py-3 bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-bold rounded-full hover:shadow-lg hover:shadow-amber-500/30 transition-all"
              >
                Awesome! 🎉
              </motion.button>
            </div>

            {/* Floating particles */}
            {[...Array(10)].map((_, i) => (
              <motion.div
                key={i}
                initial={{ 
                  x: "50%", 
                  y: "50%",
                  scale: 0,
                }}
                animate={{
                  x: `${Math.random() * 100}%`,
                  y: `${Math.random() * 100}%`,
                  scale: [0, 1, 0],
                }}
                transition={{
                  duration: 2,
                  delay: i * 0.2,
                  repeat: Infinity,
                }}
                className="absolute w-2 h-2 rounded-full bg-amber-400"
                style={{
                  boxShadow: "0 0 10px #fbbf24",
                }}
              />
            ))}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
