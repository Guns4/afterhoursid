"use client";

import { motion } from "framer-motion";
import { Star, Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

/**
 * Cloudinary image optimization helper
 * Transforms URL to use f_auto, q_auto, w_400, c_fill
 */
function getCloudinaryOptimizedUrl(url: string | null, width: number = 400): string {
  if (!url) return "";
  
  // Already Cloudinary URL
  if (url.includes('cloudinary.com')) {
    // Check if already has transformation
    if (url.includes('/upload/')) {
      return url.replace('/upload/', `/upload/f_auto,q_auto,w_${width},c_fill/`);
    }
  }
  
  return url;
}

// Fallback gradient for missing images
const FALLBACK_GRADIENT = "bg-gradient-to-br from-[#1a1a1a] via-[#0a0a0a] to-[#121212]";

export interface VenueCardStoryProps {
  id: string;
  name: string;
  cloudinaryUrl: string | null;
  category: string;
  distance: number; // in km
  rating: number;
  adsTier?: "free" | "silver" | "gold" | "platinum";
  isLive?: boolean;
}

/**
 * VenueCardStory - Vertical Instagram Story-style card (4:5 aspect ratio)
 * Features: Glassmorphism, neon gold glow, platinum shimmer effect,
 * live indicator, distance display, rating
 */
export function VenueCardStory({
  id,
  name,
  cloudinaryUrl,
  category,
  distance,
  rating,
  adsTier = "free",
  isLive = false,
}: VenueCardStoryProps) {
  const [imageError, setImageError] = useState(false);
  const optimizedUrl = cloudinaryUrl ? getCloudinaryOptimizedUrl(cloudinaryUrl, 400) : null;
  
  const isPlatinum = adsTier === "platinum";
  const isGold = adsTier === "gold";

  // Format distance
  const formatDistance = (km: number) => {
    if (km < 0) return "Unknown";
    if (km < 1) return `${Math.round(km * 1000)}m`;
    return `${km.toFixed(1)} km`;
  };

  return (
    <Link href={`/venues/${id}`} prefetch={false} className="block">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        whileHover={{ scale: 1.03 }}
        whileTap={{ scale: 0.98 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
        className={cn(
          // Base container - 4:5 vertical aspect ratio
          "relative w-full aspect-[4/5] rounded-2xl overflow-hidden",
          // Background
          "bg-[#0a0a0a]",
          // Border - tier based
          isPlatinum ? "border-2 border-[#D4AF37]" : 
          isGold ? "border border-[#D4AF37]/60" :
          "border border-[#D4AF37]/20",
          // Base shadow
          isPlatinum ? "shadow-[0_0_25px_rgba(212,175,55,0.4)]" :
          isGold ? "shadow-[0_0_15px_rgba(212,175,55,0.3)]" :
          "shadow-lg"
        )}
      >
        {/* Platinum shimmer effect overlay */}
        {isPlatinum && (
          <div className="absolute inset-0 overflow-hidden pointer-events-none z-20">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-[#D4AF37]/10 to-transparent 
              animate-shimmer opacity-30" 
              style={{ 
                background: 'linear-gradient(110deg, transparent 30%, rgba(212,175,55,0.15) 50%, transparent 70%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 3s infinite'
              }} 
            />
          </div>
        )}

        {/* Image Container */}
        <div className="absolute inset-0">
          {optimizedUrl && !imageError ? (
            <Image
              src={optimizedUrl}
              alt={name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
              className="object-cover"
              loading="lazy"
              onError={() => setImageError(true)}
            />
          ) : (
            <div className={cn("w-full h-full", FALLBACK_GRADIENT)}>
              {/* Placeholder pattern */}
              <div className="w-full h-full flex items-center justify-center opacity-20">
                <div className="text-[#D4AF37] text-4xl font-bold">
                  {name.charAt(0).toUpperCase()}
                </div>
              </div>
            </div>
          )}
          
          {/* Gradient overlay for text readability */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/30 to-transparent" />
        </div>

        {/* LIVE Indicator - Top Right */}
        {isLive && (
          <div className="absolute top-3 right-3 z-30">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={cn(
                "flex items-center gap-1.5 px-3 py-1.5 rounded-full",
                "bg-red-600/90 backdrop-blur-md",
                "border border-red-500/50",
                "shadow-[0_0_15px_rgba(220,38,38,0.6)]",
                "animate-pulse"
              )}
            >
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <span className="text-xs font-bold text-white tracking-wider">LIVE</span>
            </motion.div>
          </div>
        )}

        {/* Distance - Bottom Left */}
        <div className="absolute bottom-20 left-3 z-30">
          <div className={cn(
            "px-2.5 py-1 rounded-lg backdrop-blur-md",
            "bg-[#0a0a0a]/70 border",
            isPlatinum ? "border-[#D4AF37]/60" : "border-[#D4AF37]/30"
          )}>
            <span className="text-[#D4AF37] font-bold text-sm tracking-wide">
              {formatDistance(distance)} away
            </span>
          </div>
        </div>

        {/* Glassmorphism Info Panel - Bottom */}
        <div className="absolute bottom-0 left-0 right-0 z-30">
          {/* Glassmorphism background */}
          <div className={cn(
            "backdrop-blur-xl bg-[#0a0a0a]/80",
            "border-t border-[#D4AF37]/20",
            "p-3"
          )}>
            {/* Category Tag */}
            <div className="mb-1">
              <span className="text-xs font-medium text-[#D4AF37]/80 uppercase tracking-wider">
                {category}
              </span>
            </div>
            
            {/* Venue Name & Rating */}
            <div className="flex items-start justify-between gap-2">
              <h3 className="text-white font-bold text-lg leading-tight line-clamp-2">
                {name}
              </h3>
              
              {/* Rating */}
              <div className="flex items-center gap-1 shrink-0">
                <Star className="w-4 h-4 text-[#D4AF37] fill-[#D4AF37]" />
                <span className="text-white font-semibold text-sm">
                  {rating.toFixed(1)}
                </span>
              </div>
            </div>

            {/* Platinum Badge */}
            {isPlatinum && (
              <div className="mt-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-md
                bg-gradient-to-r from-[#D4AF37] to-[#B8962E]">
                <CrownIcon className="w-3 h-3 text-black" />
                <span className="text-[10px] font-bold text-black uppercase tracking-wider">
                  PLATINUM
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Hover: Gold border glow */}
        <div className={cn(
          "absolute inset-0 rounded-2xl pointer-events-none",
          "opacity-0 group-hover:opacity-100 transition-opacity duration-300",
          isPlatinum ? "ring-2 ring-[#D4AF37] ring-opacity-60" :
          "ring-1 ring-[#D4AF37]/40"
        )} />
      </motion.div>
    </Link>
  );
}

// Simple Crown icon component
function CrownIcon({ className }: { className?: string }) {
  return (
    <svg 
      className={className}
      viewBox="0 0 24 24" 
      fill="currentColor"
    >
      <path d="M5 16L3 5l5.5 5L12 4l3.5 6L21 5l-2 11H5zm14 3c0 .6-.4 1-1 1H6c-.6 0-1-.4-1-1v-1h14v1z"/>
    </svg>
  );
}

/**
 * Skeleton loader for VenueCardStory
 * Shows pulsing dark gradient while loading
 */
export function VenueCardStorySkeleton() {
  return (
    <div className={cn(
      "w-full aspect-[4/5] rounded-2xl overflow-hidden",
      "bg-[#0a0a0a] border border-white/5",
      "animate-pulse"
    )}>
      {/* Image placeholder */}
      <div className="w-full h-3/4 bg-gradient-to-br from-[#1a1a1a] to-[#0a0a0a]" />
      
      {/* Info placeholder */}
      <div className="p-3 space-y-2">
        <div className="h-3 w-16 bg-[#1a1a1a] rounded" />
        <div className="h-5 w-3/4 bg-[#1a1a1a] rounded" />
        <div className="h-4 w-12 bg-[#1a1a1a] rounded" />
      </div>
    </div>
  );
}

/**
 * Grid skeleton loader for multiple cards
 */
export function VenueCardStoryGridSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <VenueCardStorySkeleton key={i} />
      ))}
    </div>
  );
}
