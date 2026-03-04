"use client";

import { motion } from "framer-motion";
import { MapPin, Star, Radio, Crown, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";
import Image from "next/image";

// Gold-themed fallback image for venues
const FALLBACK_IMAGE = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='300' viewBox='0 0 400 300'%3E%3Crect fill='%23121212' width='400' height='300'/%3E%3Ccircle fill='%23D4AF37' cx='200' cy='130' r='60' opacity='0.15'/%3E%3Ctext fill='%23D4AF37' x='200' y='210' font-family='sans-serif' font-size='16' text-anchor='middle' opacity='0.5'%3EVenue%3C/text%3E%3C/svg%3E";

export interface VenueCardProps {
  id: string;
  name: string;
  coverImage: string | null;
  category: string;
  address: string | null;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  isVerified: boolean;
  tier: "free" | "silver" | "gold" | "platinum";
  isLiveNow?: boolean;
  onClick?: () => void;
}

export function VenueCard({
  id,
  name,
  coverImage,
  category,
  address,
  distanceKm,
  rating,
  reviewCount,
  isVerified,
  tier,
  isLiveNow = false,
  onClick,
}: VenueCardProps) {
  // Handle missing/404 images with fallback
  const handleImageError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    e.currentTarget.src = FALLBACK_IMAGE;
  };

  // Get tier-specific styling
  const getTierStyles = () => {
    switch (tier) {
      case "platinum":
        return {
          border: "border-[#E5E4E2]",
          glow: "shadow-[0_0_20px_rgba(229,228,226,0.3)]",
          badge: "bg-gradient-to-r from-gray-200 to-gray-400",
          icon: "text-gray-300",
        };
      case "gold":
        return {
          border: "border-[#D4AF37]",
          glow: "shadow-[0_0_20px_rgba(212,175,55,0.3)]",
          badge: "bg-gradient-to-r from-yellow-400 to-amber-500",
          icon: "text-[#D4AF37]",
        };
      case "silver":
        return {
          border: "border-[#C0C0C0]",
          glow: "shadow-[0_0_15px_rgba(192,192,192,0.2)]",
          badge: "bg-gradient-to-r from-gray-300 to-gray-500",
          icon: "text-gray-400",
        };
      default:
        return {
          border: "border-white/10",
          glow: "",
          badge: "bg-gradient-to-r from-blue-500 to-blue-600",
          icon: "text-blue-400",
        };
    }
  };

  const tierStyles = getTierStyles();

  // Format distance
  const formatDistance = (km: number) => {
    if (km < 0) return "Distance unknown";
    if (km < 1) return `${Math.round(km * 1000)}m away`;
    return `${km.toFixed(1)}km away`;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onClick={onClick}
      className={cn(
        "group relative bg-[#121212] rounded-2xl overflow-hidden border-2 cursor-pointer transition-all duration-300",
        tierStyles.border,
        tierStyles.glow
      )}
    >
      {/* Neon border glow effect on hover */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
        <div className={cn(
          "absolute inset-0 rounded-2xl",
          tier === "platinum" ? "bg-gradient-to-r from-gray-200/10 via-white/5 to-gray-200/10" :
          tier === "gold" ? "bg-gradient-to-r from-[#D4AF37]/10 via-yellow-500/5 to-[#D4AF37]/10" :
          "bg-gradient-to-r from-white/5 via-transparent to-white/5"
        )} />
      </div>

      {/* Image Container */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={coverImage || FALLBACK_IMAGE}
          alt={name}
          onError={handleImageError}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
        />
        
        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#121212] via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3 left-3 right-3 flex justify-between items-start">
          <div className="flex gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-black/60 backdrop-blur-md border border-white/10 text-white">
              {category}
            </span>
          </div>
          
          {/* Live indicator */}
          {isLiveNow && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-600/90 backdrop-blur-md border border-red-500/50"
            >
              <Radio className="w-3 h-3 text-white animate-pulse" />
              <span className="text-xs font-bold text-white">LIVE</span>
            </motion.div>
          )}
        </div>

        {/* Tier badge */}
        {tier !== "free" && (
          <div className={cn(
            "absolute bottom-3 right-3 px-3 py-1 rounded-full flex items-center gap-1",
            tierStyles.badge
          )}>
            <Crown className={cn("w-3 h-3", tier === "platinum" ? "text-black" : "text-black")} />
            <span className={cn("text-xs font-bold uppercase tracking-wider", tier === "platinum" ? "text-black" : "text-black")}>
              {tier}
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-bold text-white truncate group-hover:text-[#D4AF37] transition-colors">
              {name}
            </h3>
            {address && (
              <div className="flex items-center text-gray-500 text-sm mt-1">
                <MapPin className="w-3 h-3 mr-1 flex-shrink-0" />
                <span className="truncate">{address}</span>
              </div>
            )}
          </div>
          
          {/* Rating */}
          <div className="flex items-center bg-[#1a1a1a] px-2 py-1 rounded-lg border border-white/10 ml-2">
            <Star className={cn("w-4 h-4 mr-1", tierStyles.icon)} />
            <span className="font-bold text-white text-sm">{rating.toFixed(1)}</span>
            <span className="text-xs text-gray-500 ml-1">({reviewCount})</span>
          </div>
        </div>

        {/* Footer info */}
        <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
          <span className="text-sm text-gray-400">
            {formatDistance(distanceKm)}
          </span>
          
          {/* Verified badge */}
          {isVerified && (
            <div className="flex items-center gap-1 text-[#D4AF37]">
              <Sparkles className="w-3 h-3" />
              <span className="text-xs font-medium">Verified</span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

// Ad Banner Component for Promotions
interface AdBannerProps {
  title: string;
  description: string;
  imageUrl: string;
  discount?: string;
  onClick?: () => void;
}

export function AdBanner({ title, description, imageUrl, discount, onClick }: AdBannerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      onClick={onClick}
      className="relative h-32 rounded-xl overflow-hidden cursor-pointer group"
    >
      <img
        src={imageUrl || FALLBACK_IMAGE}
        alt={title}
        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-transparent" />
      
      {/* Content */}
      <div className="absolute inset-0 p-4 flex flex-col justify-center">
        {discount && (
          <span className="inline-block px-2 py-1 rounded bg-[#D4AF37] text-black text-xs font-bold w-fit mb-2">
            {discount}
          </span>
        )}
        <h4 className="text-white font-bold text-lg">{title}</h4>
        <p className="text-gray-300 text-sm line-clamp-1">{description}</p>
      </div>

      {/* Glow effect */}
      <div className="absolute inset-0 rounded-xl ring-1 ring-[#D4AF37]/30 group-hover:ring-[#D4AF37]/60 transition-all" />
    </motion.div>
  );
}
