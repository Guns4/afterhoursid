/**
 * Leaderboard Card Component
 * Neon Cyberpunk themed ranking display
 */

"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Trophy, Medal, Crown, Users } from "lucide-react";
import { cn } from "@/lib/utils";

interface LeaderboardEntry {
  rank: number;
  userId: string;
  name: string | null;
  username: string | null;
  avatar: string | null;
  city: string | null;
  level: number;
  totalXP: number;
  badges: number;
}

interface LeaderboardCardProps {
  city?: string;
  className?: string;
}

// Rank medal colors
const RANK_COLORS = {
  1: {
    bg: "from-yellow-400 to-amber-600",
    glow: "shadow-yellow-500/50",
    icon: Crown,
    label: "Champion",
  },
  2: {
    bg: "from-gray-300 to-gray-500",
    glow: "shadow-gray-400/50",
    icon: Medal,
    label: "Silver",
  },
  3: {
    bg: "from-orange-600 to-orange-800",
    glow: "shadow-orange-500/50",
    icon: Trophy,
    label: "Bronze",
  },
};

function getRankStyle(rank: number) {
  return RANK_COLORS[rank as keyof typeof RANK_COLORS] || null;
}

export default function LeaderboardCard({ city, className }: LeaderboardCardProps) {
  const [leaders, setLeaders] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCity, setSelectedCity] = useState(city || "");

  useEffect(() => {
    async function fetchLeaderboard() {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCity) {
          params.append("city", selectedCity);
        }
        params.append("limit", "10");

        const response = await fetch(`/api/leaderboard?${params}`);
        const data = await response.json();

        if (data.success) {
          setLeaders(data.leaderboard);
        }
      } catch (error) {
        console.error("Failed to fetch leaderboard:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchLeaderboard();
  }, [selectedCity]);

  const cities = ["", "Jakarta", "Bandung", "Surabaya", "Bali", "Yogyakarta"];

  return (
    <div className={cn("bg-zinc-900/80 backdrop-blur-xl rounded-2xl border border-zinc-800 overflow-hidden", className)}>
      {/* Header */}
      <div className="bg-gradient-to-r from-zinc-900 to-zinc-800 p-4 border-b border-zinc-700">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-bold text-white">
              Top Socialites
            </h2>
          </div>

          {/* City Selector */}
          <select
            value={selectedCity}
            onChange={(e) => setSelectedCity(e.target.value)}
            className="bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-1.5 text-sm text-white"
          >
            {cities.map((c) => (
              <option key={c} value={c}>
                {c || "All Cities"}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="p-8 text-center">
          <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-zinc-500 mt-2">Loading leaders...</p>
        </div>
      )}

      {/* Leaderboard List */}
      {!loading && (
        <div className="divide-y divide-zinc-800">
          {leaders.map((entry, index) => {
            const rankStyle = getRankStyle(entry.rank);
            const isTop3 = entry.rank <= 3;

            return (
              <motion.div
                key={entry.userId}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                className={cn(
                  "flex items-center gap-4 p-4 hover:bg-zinc-800/50 transition-colors",
                  isTop3 && "bg-zinc-800/30"
                )}
              >
                {/* Rank */}
                <div className="w-10 text-center">
                  {rankStyle ? (
                    <div className={cn(
                      "w-10 h-10 rounded-full flex items-center justify-center",
                      "bg-gradient-to-br",
                      rankStyle.bg,
                      rankStyle.glow,
                      "shadow-lg"
                    )}>
                      <rankStyle.icon className="w-5 h-5 text-black" />
                    </div>
                  ) : (
                    <span className="text-xl font-bold text-zinc-400">
                      {entry.rank}
                    </span>
                  )}
                </div>

                {/* Avatar */}
                <div className="relative">
                  {entry.avatar ? (
                    <Image
                      src={entry.avatar}
                      alt={entry.name || "User"}
                      width={48}
                      height={48}
                      className="w-12 h-12 rounded-full object-cover border-2 border-zinc-700"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-full bg-zinc-800 flex items-center justify-center border-2 border-zinc-700">
                      <Users className="w-6 h-6 text-zinc-500" />
                    </div>
                  )}
                  
                  {/* Level badge */}
                  <div className="absolute -bottom-1 -right-1 bg-amber-500 text-black text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {entry.level}
                  </div>
                </div>

                {/* Name & Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-white truncate">
                      {entry.name || entry.username || "Anonymous"}
                    </h3>
                    {isTop3 && (
                      <span className={cn(
                        "text-xs px-2 py-0.5 rounded-full",
                        "bg-gradient-to-r from-amber-500/20 to-yellow-500/20",
                        "text-amber-400 border border-amber-500/30"
                      )}>
                        {rankStyle?.label}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-zinc-500">
                    {entry.city && <span>{entry.city}</span>}
                    {entry.badges > 0 && (
                      <span>{entry.badges} badges</span>
                    )}
                  </div>
                </div>

                {/* XP */}
                <div className="text-right">
                  <p className="text-lg font-bold text-amber-400">
                    {entry.totalXP.toLocaleString("id-ID")}
                  </p>
                  <p className="text-xs text-zinc-500">XP</p>
                </div>
              </motion.div>
            );
          })}

          {/* Empty State */}
          {leaders.length === 0 && (
            <div className="p-8 text-center">
              <Trophy className="w-12 h-12 text-zinc-600 mx-auto mb-2" />
              <p className="text-zinc-500">No leaders yet</p>
              <p className="text-zinc-600 text-sm">Be the first to top the chart!</p>
            </div>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="p-3 bg-zinc-900/50 border-t border-zinc-800 text-center">
        <a
          href="/leaderboard"
          className="text-sm text-amber-400 hover:text-amber-300 transition-colors"
        >
          View full leaderboard →
        </a>
      </div>
    </div>
  );
}
