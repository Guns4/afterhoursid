"use client";

import { cn } from "@/lib/utils";

/**
 * VenueCardSkeleton - Loading placeholder for VenueCardStory
 * 
 * Features:
 * - 100% identical layout to VenueCardStory (4:5 aspect ratio)
 * - GPU-accelerated shimmer animation
 * - No layout shift when data loads
 * - Maintains card structure visibility
 */

export function VenueCardSkeleton() {
  return (
    <div 
      className={cn(
        // Identical container dimensions to VenueCardStory
        "relative w-full aspect-[4/5] rounded-2xl overflow-hidden",
        // Subtle border to show structure
        "border border-[#D4AF37]/10",
        // Base background
        "bg-[#0a0a0a]"
      )}
    >
      {/* Shimmer overlay for entire card */}
      <div className="absolute inset-0 animate-shimmer pointer-events-none" />
      
      {/* Image Area Skeleton - Top ~60% */}
      <div className="absolute inset-0 top-0 h-[60%]">
        {/* Shimmer gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
      </div>
      
      {/* LIVE Badge Placeholder - Top Right */}
      <div className="absolute top-3 right-3 z-20">
        <div className="w-14 h-6 rounded-full bg-[#1a1a1a] border border-white/5" />
      </div>
      
      {/* Distance Badge Placeholder - Bottom Left (above glass panel) */}
      <div className="absolute bottom-[36%] left-3 z-20">
        <div className="w-20 h-6 rounded-lg bg-[#1a1a1a] border border-white/5" />
      </div>
      
      {/* Glassmorphism Info Panel - Bottom ~40% */}
      <div className={cn(
        "absolute bottom-0 left-0 right-0",
        "bg-[#0a0a0a]/60 backdrop-blur-xl",
        "border-t border-[#D4AF37]/10",
        "p-3 space-y-2"
      )}>
        {/* Category Tag */}
        <div className="w-16 h-3 rounded bg-[#1a1a1a]" />
        
        {/* Title - 70% width */}
        <div className="w-[70%] h-5 rounded bg-[#1a1a1a]" />
        
        {/* Rating Row - 40% width */}
        <div className="w-[40%] h-4 rounded bg-[#1a1a1a]" />
        
        {/* Platinum Badge Placeholder */}
        <div className="mt-2 w-20 h-4 rounded-md bg-[#1a1a1a]" />
      </div>
    </div>
  );
}

/**
 * VenueCardSkeletonGrid - Grid of skeleton cards for loading state
 */
export function VenueCardSkeletonGrid({ 
  count = 10,
  className 
}: { 
  count?: number;
  className?: string;
}) {
  return (
    <div className={cn(
      "grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4",
      className
    )}>
      {Array.from({ length: count }).map((_, index) => (
        <VenueCardSkeleton key={index} />
      ))}
    </div>
  );
}

export default VenueCardSkeleton;
