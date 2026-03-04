"use client";

import { motion } from "framer-motion";
import { MapPin, Star, Radio, Crown } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";

// Cloudinary optimized image URL builder
function getOptimizedImageUrl(url: string | null, width: number = 400): string {
  if (!url) return FALLBACK_IMAGE;
  
  // If already Cloudinary URL, add transformation parameters
  if (url.includes('cloudinary.com')) {
    // Insert transformation before the version/public_id
    const hasTransform = url.includes('/upload/');
    if (hasTransform) {
      return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_fill/`);
    }
  }
  
  return url;
}

// Gold-themed fallback image for venues
const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23121212' width='400' height='300'/%3E%3Ccircle fill='%23D4AF37' cx='200' cy='130' r='60' opacity='0.15'/%3E%3Ctext fill='%23D4AF37' x='200' y='210' font-family='sans-serif' font-size='16' text-anchor='middle' opacity='0.5'%3EVenue%3C/text%3E%3C/svg%3E";

export interface VenueCardNearMeProps {
  id: string;
  name: string;
  coverImage: string | null;
  category: string;
  address?: string | null;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  tier: "free" | "silver" | "gold" | "platinum";
  isLive?: boolean;
  isVerified?: boolean;
}

/**
 * VenueCardNearMe - Optimized for near-me venue listing
 * Features: Cloudinary optimization, neon cyberpunk luxury styling,
 * platinum tier priority highlighting, live streaming indicator
 */
export function VenueCardNearMe({
  id,
  name,
  coverImage,
  category,
  address,
  distanceKm,
  rating,
  reviewCount,
  tier = "free",
  isLive = false,
  isVerified = false,
}: VenueCardNearMeProps) {
  // Optimize image URL for performance
  const optimizedImageUrl = getOptimizedImageUrl(coverImage);

  // Handle image load error
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  // Platinum tier has special styling
  const isPlatinum = tier === "platinum";
  const isGold = tier === "gold";

  // Tier-specific styling
  const getTierBorderColor = () => {
    if (isPlatinum) return "border-[#E5E4E2]";
    if (isGold) return "border-[#D4AF37]";
    if (tier === "silver") return "border-[#C0C0C0]";
    return "border-white/10";
  };

  const getTierGlow = () => {
    if (isPlatinum) return "shadow-[0_0_20px_rgba(229,228,226,0.4)]";
    if (isGold) return "shadow-[0_0_20px_rgba(212,175,55,0.4)]";
    if (tier === "silver") return "shadow-[0_0_15px_rgba(192,192,192,0.3)]";
    return "shadow-none";
  };

  const getHoverGlow = () => {
    if (isPlatinum) return "group-hover:shadow-[0_0_30px_rgba(229,228,226,0.6)]";
    if (isGold) return "group-hover:shadow-[0_0_30px_rgba(212,175,55,0.6)]";
    return "group-hover:shadow-[0_0_15px_rgba(212,175,55,0.3)]";
  };

  const getBadgeGradient = () => {
    if (isPlatinum) return "from-gray-200 to-gray-400";
    if (isGold) return "from-yellow-400 to-amber-500";
    if (tier === "silver") return "from-gray-300 to-gray-500";
    return "from-blue-500 to-blue-600";
  };

  return (
    <Link href={`/venues/${id}`} prefetch={false}>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={cn(
          // Base styles
          "group relative bg-[#0a0a0a]/80 backdrop-blur-xl rounded-2xl overflow-hidden",
          "border-2 cursor-pointer transition-all duration-300",
          // Tier-specific border
          getTierBorderColor(),
          // Base glow
          getTierGlow(),
          // Hover glow effect
          getHoverGlow()
        )}
      >
        {/* Glassmorphism overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/5 via-transparent to-black/20 pointer-events-none" />

        {/* Neon border animation on hover */}
        <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
          <div className={cn(
            "absolute inset-0 rounded-2xl animate-pulse",
            isPlatinum ? "bg-gradient-to-r from-gray-100/20 via-white/10 to-gray-100/20" :
            isGold ? "bg-gradient-to-r from-[#D4AF37]/20 via-yellow-500/10 to-[#D4AF37]/20" :
            "bg-gradient-to-r from-white/10 via-transparent to-white/10"
          )} />
        </div>

        {/* Image Container */}
        <div className="relative h-40 sm:h-44 overflow-hidden">
          <img
            src={optimizedImageUrl}
            alt={name}
            onError={handleImageError}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
          />
          
          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/20 to-transparent" />

          {/* Top badges row */}
          <div className="absolute top-2 left-2 right-2 flex justify-between items-start z-10">
            {/* Category badge */}
            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider 
              bg-black/50 backdrop-blur-md border border-white/10 text-white/90">
              {category}
            </span>
            
            {/* Live indicator with pulse */}
            {isLive && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="flex items-center gap-1 px-2 py-1 rounded-lg 
                  bg-red-600/90 backdrop-blur-md border border-red-500/50 shadow-[0_0_10px_rgba(220,38,38,0.5)]"
              >
                <Radio className="w-3 h-3 text-white animate-pulse" />
                <span className="text-[10px] font-bold text-white tracking-wider">LIVE</span>
              </motion.div>
            )}
          </div>

          {/* Tier badge (bottom right of image) */}
          {tier !== "free" && (
            <div className={cn(
              "absolute bottom-2 right-2 px-2 py-0.5 rounded-md flex items-center gap-1",
              "bg-gradient-to-r shadow-lg",
              getBadgeGradient()
            )}>
              <Crown className={cn("w-2.5 h-2.5", isPlatinum ? "text-black" : "text-black")} />
              <span className={cn("text-[10px] font-bold uppercase tracking-wider", isPlatinum ? "text-black" : "text-black")}>
                {tier}
              </span>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-3 sm:p-4 relative z-10">
          <div className="flex justify-between items-start gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="text-base sm:text-lg font-bold text-white truncate 
                group-hover:text-[#D4AF37] transition-colors duration-200">
                {name}
              </h3>
              {address && (
                <div className="flex items-center text-gray-500 text-xs mt-0.5">
                  <MapPin className="w-3 h-3 mr-1 flex-shrink-0 text-[#D4AF37]/60" />
                  <span className="truncate">{address}</span>
                </div>
              )}
            </div>
            
            {/* Rating with gold stars */}
            <div className="flex items-center bg-[#1a1a1a]/80 px-2 py-1 rounded-lg border border-white/5 shrink-0">
              <Star className="w-3.5 h-3.5 mr-1 text-[#D4AF37] fill-[#D4AF37]" />
              <span className="font-bold text-white text-sm">{rating.toFixed(1)}</span>
            </div>
          </div>

          {/* Footer: Distance & Verified */}
          <div className="flex justify-between items-center mt-3 pt-2 border-t border-white/5">
            {/* Distance in gold text */}
            <span className={cn(
              "text-sm font-medium",
              distanceKm >= 0 ? "text-[#D4AF37]" : "text-gray-500"
            )}>
              {distanceKm >= 0 
                ? distanceKm < 1 
                  ? `${Math.round(distanceKm * 1000)}m away` 
                  : `${distanceKm.toFixed(1)} km away`
                : "Distance unknown"
              }
            </span>
            
            {/* Review count */}
            <span className="text-xs text-gray-500">
              ({reviewCount} reviews)
            </span>
          </div>
        </div>
      </motion.div>
    </Link>
  );
}

// Skeleton loading component
export function VenueCardNearMeSkeleton() {
  return (
    <div className="bg-[#0a0a0a]/80 backdrop-blur-xl rounded-2xl overflow-hidden border border-white/10 animate-pulse">
      <div className="h-40 sm:h-44 bg-gray-800" />
      <div className="p-3 sm:p-4">
        <div className="flex justify-between items-start gap-2">
          <div className="flex-1">
            <div className="h-5 w-3/4 bg-gray-800 rounded mb-2" />
            <div className="h-3 w-1/2 bg-gray-800 rounded" />
          </div>
          <div className="h-6 w-12 bg-gray-800 rounded" />
        </div>
        <div className="flex justify-between mt-3 pt-2 border-t border-white/5">
          <div className="h-4 w-20 bg-gray-800 rounded" />
          <div className="h-4 w-16 bg-gray-800 rounded" />
        </div>
      </div>
    </div>
  );
}
