"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Star, BadgeCheck, Camera, Crown } from "lucide-react";
import { cn } from "@/lib/utils";

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  photos: string[];
  isVerified: boolean;
  isElite: boolean;
  sentimentEmoji: string | null;
  createdAt: Date;
  user: {
    id: string;
    name: string | null;
    username: string | null;
    image: string | null;
  };
}

// Get sentiment emoji based on rating
export function getSentimentEmoji(rating: number): string {
  if (rating >= 5) return "🥂";
  if (rating >= 4) return "💃";
  if (rating >= 3) return "✨";
  if (rating >= 2) return "😐";
  return "😕";
}

// Get sentiment label based on rating
export function getSentimentLabel(rating: number): string {
  if (rating >= 5) return "Amazing!";
  if (rating >= 4) return "Great!";
  if (rating >= 3) return "Good";
  if (rating >= 2) return "Okay";
  return "Needs Improvement";
}

interface ReviewCardProps {
  review: Review;
}

export default function ReviewCard({ review }: ReviewCardProps) {
  const sentimentEmoji = review.sentimentEmoji || getSentimentEmoji(review.rating);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-obsidian rounded-2xl p-6 border border-gray-800 hover:border-metallic-gold/30 transition-all"
    >
      <div className="flex items-start gap-4">
        {/* User Avatar */}
        <div className="relative">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-800">
            {review.user.image ? (
              <Image
                src={review.user.image}
                alt={review.user.name || "User"}
                fill
                className="object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-500">
                {review.user.name?.charAt(0) || "U"}
              </div>
            )}
          </div>
          {/* Verified Badge */}
          {review.isVerified && (
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
              <BadgeCheck className="h-3 w-3 text-white" />
            </div>
          )}
          {/* Elite Badge */}
          {review.isElite && (
            <div className="absolute -top-1 -right-1 w-5 h-5 bg-metallic-gold rounded-full flex items-center justify-center">
              <Crown className="h-3 w-3 text-deep-black" />
            </div>
          )}
        </div>

        {/* Review Content */}
        <div className="flex-1">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-soft-white">
                  {review.user.name || "Anonymous"}
                </span>
                {review.isElite && (
                  <span className="px-2 py-0.5 bg-metallic-gold/20 text-metallic-gold text-xs font-bold rounded-full">
                    ELITE
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500">
                {new Date(review.createdAt).toLocaleDateString("id-ID", {
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>

            {/* Sentiment Emoji */}
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="text-2xl"
            >
              {sentimentEmoji}
            </motion.div>
          </div>

          {/* Rating Stars - Neon Gold */}
          <div className="flex items-center gap-1 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <motion.div
                key={star}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: star * 0.1 }}
              >
                <Star
                  className={cn(
                    "h-5 w-5",
                    star <= review.rating
                      ? "fill-metallic-gold text-metallic-gold drop-shadow-[0_0_8px_rgba(212,175,55,0.8)]"
                      : "fill-gray-700 text-gray-700"
                  )}
                />
              </motion.div>
            ))}
            <span className="ml-2 text-metallic-gold font-bold">
              {getSentimentLabel(review.rating)}
            </span>
          </div>

          {/* Comment */}
          {review.comment && (
            <p className="text-gray-300 leading-relaxed mb-4">
              {review.comment}
            </p>
          )}

          {/* Photos */}
          {review.photos.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {review.photos.map((photo, idx) => (
                <div
                  key={idx}
                  className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0"
                >
                  <Image
                    src={photo}
                    alt={`Review photo ${idx + 1}`}
                    fill
                    className="object-cover hover:scale-110 transition-transform"
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
