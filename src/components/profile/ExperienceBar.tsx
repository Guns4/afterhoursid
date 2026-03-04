/**
 * Experience Bar Component
 * Neon-styled progress bar with bouncy animation
 */

"use client";

import { motion, useSpring, useTransform } from "framer-motion";
import { Star, Trophy, Flame } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExperienceBarProps {
  level: number;
  currentXP: number;
  nextLevelXP: number;
  progress: number;
  currentStreak?: number;
  className?: string;
}

// Level colors based on rarity
const LEVEL_COLORS = {
  1: "from-gray-400 to-gray-500",    // Bronze
  2: "from-gray-300 to-gray-400",    // Silver
  3: "from-amber-400 to-yellow-500", // Gold
  4: "from-rose-400 to-pink-500",     // Ruby
  5: "from-emerald-400 to-teal-500", // Emerald
  6: "from-blue-400 to-indigo-500",   // Sapphire
  7: "from-violet-400 to-purple-500", // Amethyst
  8: "from-amber-300 to-orange-400",  // Topaz
  9: "from-rose-300 to-red-400",      // Garnet
  10: "from-cyan-300 to-blue-400",   // Diamond
};

function getLevelColor(level: number): string {
  if (level <= 1) return LEVEL_COLORS[1];
  if (level <= 3) return LEVEL_COLORS[2];
  if (level <= 5) return LEVEL_COLORS[3];
  if (level <= 7) return LEVEL_COLORS[4];
  if (level <= 10) return LEVEL_COLORS[5];
  return LEVEL_COLORS[10];
}

function getLevelTitle(level: number): string {
  if (level <= 3) return "Bronze";
  if (level <= 6) return "Silver";
  if (level <= 9) return "Gold";
  if (level <= 12) return "Platinum";
  if (level <= 15) return "Diamond";
  return "Legend";
}

export default function ExperienceBar({
  level,
  currentXP,
  nextLevelXP,
  progress,
  currentStreak = 0,
  className,
}: ExperienceBarProps) {
  // Create bouncy spring animation
  const springProgress = useSpring(progress, {
    stiffness: 100,
    damping: 15,
    mass: 1,
  });

  // Transform progress to percentage
  const progressWidth = useTransform(springProgress, [0, 100], ["0%", "100%"]);

  // Glow animation
  const glowIntensity = useTransform(springProgress, [0, 50, 100], [0.3, 0.6, 1]);

  const levelColor = getLevelColor(level);
  const levelTitle = getLevelTitle(level);

  return (
    <div className={cn("space-y-3", className)}>
      {/* Level Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          {/* Level Badge */}
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={cn(
              "relative w-14 h-14 rounded-full flex items-center justify-center",
              "bg-gradient-to-br shadow-lg",
              levelColor
            )}
          >
            <span className="text-2xl font-black text-black drop-shadow-sm">
              {level}
            </span>
            
            {/* Sparkle effect on high levels */}
            {level >= 10 && (
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="absolute inset-0 rounded-full border-2 border-white/30 border-dashed"
              />
            )}
          </motion.div>

          {/* Level Info */}
          <div>
            <h3 className="text-white font-bold text-lg flex items-center gap-2">
              Level {level}
              <span className={cn(
                "text-xs px-2 py-0.5 rounded-full",
                "bg-gradient-to-r from-amber-500/20 to-yellow-500/20",
                "text-amber-400 border border-amber-500/30"
              )}>
                {levelTitle}
              </span>
            </h3>
            <p className="text-zinc-400 text-sm">
              {currentXP.toLocaleString("id-ID")} / {nextLevelXP.toLocaleString("id-ID")} XP
            </p>
          </div>
        </div>

        {/* Streak */}
        {currentStreak > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={cn(
              "flex items-center gap-1 px-3 py-1.5 rounded-full",
              "bg-gradient-to-r from-orange-500/20 to-red-500/20",
              "border border-orange-500/30"
            )}
          >
            <Flame className="w-4 h-4 text-orange-400" />
            <span className="text-orange-400 font-bold text-sm">
              {currentStreak} day{currentStreak > 1 ? "s" : ""}
            </span>
          </motion.div>
        )}
      </div>

      {/* Progress Bar Container */}
      <div className="relative">
        {/* Background Track */}
        <div className="h-4 bg-zinc-800/50 rounded-full overflow-hidden">
          {/* Animated Grid Pattern */}
          <div 
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `repeating-linear-gradient(
                90deg,
                transparent,
                transparent 8px,
                rgba(255,255,255,0.1) 8px,
                rgba(255,255,255,0.1) 16px
              )`,
            }}
          />
        </div>

        {/* Progress Bar */}
        <motion.div
          style={{ width: progressWidth }}
          className={cn(
            "absolute top-0 left-0 h-4 rounded-full",
            "bg-gradient-to-r",
            levelColor,
            "shadow-[0_0_20px_rgba(251,191,36,0.5)]"
          )}
        >
          {/* Shimmer Effect */}
          <motion.div
            animate={{ x: ["-100%", "200%"] }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent"
          />
        </motion.div>

        {/* Glow Effect */}
        <motion.div
          style={{ opacity: glowIntensity }}
          className={cn(
            "absolute top-0 left-0 h-4 rounded-full blur-md",
            "bg-gradient-to-r",
            levelColor
          )}
        />
      </div>

      {/* XP Remaining */}
      <div className="flex justify-between text-xs text-zinc-500">
        <span>Progress</span>
        <span>
          {Math.round(progress)}% to Level {level + 1}
        </span>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-3 gap-3 pt-2">
        <div className={cn(
          "bg-zinc-800/30 rounded-xl p-3 text-center",
          "border border-zinc-700/50"
        )}>
          <Trophy className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <p className="text-white font-semibold">{level}</p>
          <p className="text-zinc-500 text-xs">Level</p>
        </div>
        
        <div className={cn(
          "bg-zinc-800/30 rounded-xl p-3 text-center",
          "border border-zinc-700/50"
        )}>
          <Star className="w-5 h-5 text-amber-400 mx-auto mb-1" />
          <p className="text-white font-semibold">{(currentXP / 1000).toFixed(1)}k</p>
          <p className="text-zinc-500 text-xs">Total XP</p>
        </div>
        
        <div className={cn(
          "bg-zinc-800/30 rounded-xl p-3 text-center",
          "border border-zinc-700/50"
        )}>
          <Flame className="w-5 h-5 text-orange-400 mx-auto mb-1" />
          <p className="text-white font-semibold">{currentStreak}</p>
          <p className="text-zinc-500 text-xs">Streak</p>
        </div>
      </div>
    </div>
  );
}
