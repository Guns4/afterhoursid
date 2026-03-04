/**
 * My Nightlife Client Component
 * Displays user history with aesthetic card design
 */

"use client";

import { useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Calendar, MapPin, Star, Clock, Trophy, CheckCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import ExperienceBar from "@/components/profile/ExperienceBar";

interface Booking {
  id: string;
  venueName: string;
  venueImage: string | null;
  venueCity: string | null;
  tableType: string;
  tableNumber: string | null;
  guestCount: number;
  bookingDate: string;
  bookingTime: string;
  status: string;
  confirmationCode: string | null;
  createdAt: string;
}

interface CheckIn {
  id: string;
  venueName: string;
  venueImage: string | null;
  xpEarned: number;
  createdAt: string;
}

interface Review {
  id: string;
  venueName: string;
  venueImage: string | null;
  rating: number;
  comment: string | null;
  isVerified: boolean;
  createdAt: string;
}

interface MyNightlifeData {
  bookings: Booking[];
  checkIns: CheckIn[];
  reviews: Review[];
  stats: {
    totalBookings: number;
    totalCheckIns: number;
    totalReviews: number;
    totalXP: number;
    level: number;
  };
}

type TabType = "bookings" | "checkins" | "reviews";

export default function MyNightlifeClient({ data }: { data: MyNightlifeData }) {
  const [activeTab, setActiveTab] = useState<TabType>("bookings");

  const tabs = [
    { id: "bookings" as TabType, label: "Reservasi", count: data.bookings.length },
    { id: "checkins" as TabType, label: "Kunjungan", count: data.checkIns.length },
    { id: "reviews" as TabType, label: "Review", count: data.reviews.length },
  ];

  // Calculate XP progress
  const getLevelProgress = (totalXP: number) => {
    const levelThresholds = [0, 1000, 2500, 5000, 10000, 18000, 30000, 45000, 65000, 90000];
    let level = 1;
    for (let i = levelThresholds.length - 1; i >= 0; i--) {
      if (totalXP >= levelThresholds[i]) {
        level = i + 1;
        break;
      }
    }
    const currentLevelXP = totalXP - (levelThresholds[level - 1] || 0);
    const nextLevelXP = levelThresholds[level] || levelThresholds[level - 1] + 15000;
    const progress = (currentLevelXP / (nextLevelXP - (levelThresholds[level - 1] || 0))) * 100;
    return { level, currentXP: currentLevelXP, nextXP: nextLevelXP, progress };
  };

  const xpProgress = getLevelProgress(data.stats.totalXP);

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("id-ID", {
      weekday: "short",
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "CONFIRMED":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      case "COMPLETED":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "CANCELLED":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-amber-500/20 text-amber-400 border-amber-500/30";
    }
  };

  return (
    <div className="min-h-screen bg-black text-white">
      {/* Header */}
      <div className="bg-gradient-to-b from-zinc-900 to-black border-b border-zinc-800">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold mb-2">My Nightlife 🎉</h1>
          <p className="text-zinc-400">Riwayat dan aktivitas nightlife Anda</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-6 space-y-6">
        {/* XP Progress Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-zinc-900/50 rounded-2xl p-6 border border-zinc-800"
        >
          <div className="flex items-center gap-3 mb-4">
            <Trophy className="w-6 h-6 text-amber-400" />
            <h2 className="text-xl font-bold">Level Progression</h2>
          </div>
          
          <ExperienceBar
            level={xpProgress.level}
            currentXP={xpProgress.currentXP}
            nextLevelXP={xpProgress.nextXP}
            progress={xpProgress.progress}
            currentStreak={0}
          />
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: "Reservasi", value: data.stats.totalBookings, icon: Calendar },
            { label: "Kunjungan", value: data.stats.totalCheckIns, icon: MapPin },
            { label: "Review", value: data.stats.totalReviews, icon: Star },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800 text-center"
            >
              <stat.icon className="w-5 h-5 text-amber-400 mx-auto mb-2" />
              <p className="text-2xl font-bold">{stat.value}</p>
              <p className="text-zinc-500 text-sm">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-zinc-800">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "px-4 py-3 font-medium transition-colors relative",
                activeTab === tab.id
                  ? "text-amber-400"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              {tab.label}
              <span className="ml-2 text-xs bg-zinc-800 px-2 py-0.5 rounded-full">
                {tab.count}
              </span>
              {activeTab === tab.id && (
                <motion.div
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-0.5 bg-amber-400"
                />
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-3">
          {activeTab === "bookings" && (
            <>
              {data.bookings.length === 0 ? (
                <EmptyState
                  icon={Calendar}
                  title="Belum ada reservasi"
                  description="Mulai reservasi venue favorit Anda"
                />
              ) : (
                data.bookings.map((booking, i) => (
                  <motion.div
                    key={booking.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800 flex gap-4"
                  >
                    <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800">
                      {booking.venueImage && (
                        <Image
                          src={booking.venueImage}
                          alt={booking.venueName}
                          width={80}
                          height={80}
                          className="object-cover w-full h-full"
                        />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between">
                        <h3 className="font-semibold truncate">{booking.venueName}</h3>
                        <span className={cn(
                          "text-xs px-2 py-1 rounded-full border",
                          getStatusColor(booking.status)
                        )}>
                          {booking.status}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-zinc-400">
                        <span className="flex items-center gap-1">
                          <Calendar className="w-4 h-4" />
                          {formatDate(booking.bookingDate)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-4 h-4" />
                          {booking.bookingTime}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-sm text-zinc-500">
                        <span>{booking.tableType}</span>
                        <span>{booking.guestCount} tamu</span>
                      </div>
                    </div>
                  </motion.div>
                ))
              )}
            </>
          )}

          {activeTab === "checkins" && (
            <>
              {data.checkIns.length === 0 ? (
                <EmptyState
                  icon={MapPin}
                  title="Belum ada kunjungan"
                  description="Check-in ke venue untuk mendapat XP"
                />
              ) : (
                data.checkIns.map((checkIn, i) => (
                  <motion.div
                    key={checkIn.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800 flex gap-4"
                  >
                    <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-800">
                      {checkIn.venueImage && (
                        <Image
                          src={checkIn.venueImage}
                          alt={checkIn.venueName}
                          width={64}
                          height={64}
                          className="object-cover w-full h-full"
                        />
                      )}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold">{checkIn.venueName}</h3>
                      <p className="text-sm text-zinc-400">
                        {formatDate(checkIn.createdAt)}
                      </p>
                    </div>
                    <div className="text-amber-400 font-bold">
                      +{checkIn.xpEarned} XP
                    </div>
                  </motion.div>
                ))
              )}
            </>
          )}

          {activeTab === "reviews" && (
            <>
              {data.reviews.length === 0 ? (
                <EmptyState
                  icon={Star}
                  title="Belum ada review"
                  description="Tulis review setelah kunjungan"
                />
              ) : (
                data.reviews.map((review, i) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="bg-zinc-900/50 rounded-xl p-4 border border-zinc-800"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-lg overflow-hidden bg-zinc-800">
                          {review.venueImage && (
                            <Image
                              src={review.venueImage}
                              alt={review.venueName}
                              width={48}
                              height={48}
                              className="object-cover w-full h-full"
                            />
                          )}
                        </div>
                        <div>
                          <h3 className="font-semibold">{review.venueName}</h3>
                          <div className="flex items-center gap-1">
                            {Array.from({ length: 5 }).map((_, j) => (
                              <Star
                                key={j}
                                className={cn(
                                  "w-4 h-4",
                                  j < review.rating
                                    ? "fill-amber-400 text-amber-400"
                                    : "text-zinc-600"
                                )}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      {review.isVerified && (
                        <span className="flex items-center gap-1 text-xs text-emerald-400">
                          <CheckCircle className="w-4 h-4" />
                          Verified
                        </span>
                      )}
                    </div>
                    {review.comment && (
                      <p className="mt-3 text-zinc-400 text-sm">{review.comment}</p>
                    )}
                    <p className="mt-2 text-xs text-zinc-500">
                      {formatDate(review.createdAt)}
                    </p>
                  </motion.div>
                ))
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
}: {
  icon: any;
  title: string;
  description: string;
}) {
  return (
    <div className="text-center py-12 text-zinc-500">
      <Icon className="w-12 h-12 mx-auto mb-4 opacity-50" />
      <h3 className="text-lg font-semibold text-zinc-400">{title}</h3>
      <p className="text-sm">{description}</p>
    </div>
  );
}
