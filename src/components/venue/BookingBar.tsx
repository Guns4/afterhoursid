"use client";

import { motion } from "framer-motion";
import { Ticket, ChevronUp } from "lucide-react";

interface BookingBarProps {
  venueId: string;
  venueName: string;
  priceRange: {
    min: number;
    max: number;
    currency: string;
  };
  onBookNow: () => void;
}

// Format price to IDR
const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

export default function BookingBar({
  venueId,
  venueName,
  priceRange,
  onBookNow,
}: BookingBarProps) {
  return (
    <motion.div
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      className="fixed bottom-0 left-0 right-0 z-50 bg-deep-black/95 backdrop-blur-lg border-t border-metallic-gold/20"
    >
      {/* Scroll indicator */}
      <button
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        className="absolute -top-10 left-1/2 -translate-x-1/2 p-2 bg-metallic-gold/20 rounded-t-xl border border-metallic-gold/30 border-b-0"
      >
        <ChevronUp className="h-4 w-4 text-metallic-gold" />
      </button>

      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between gap-4">
          {/* Price Info */}
          <div className="flex flex-col">
            <span className="text-xs text-gray-400 uppercase tracking-wider">
              Mulai dari
            </span>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-bold text-metallic-gold">
                {formatPrice(priceRange.min)}
              </span>
              <span className="text-gray-500 text-sm">
                - {formatPrice(priceRange.max)}
              </span>
            </div>
          </div>

          {/* Book Button */}
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onBookNow}
            className="relative px-8 py-4 bg-gradient-to-r from-metallic-gold via-yellow-400 to-metallic-gold bg-[length:200%_auto] rounded-xl font-bold text-deep-black shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:shadow-[0_0_40px_rgba(212,175,55,0.6)] transition-shadow overflow-hidden group"
          >
            {/* Shimmer effect */}
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
            
            <span className="relative flex items-center gap-2">
              <Ticket className="h-5 w-5" />
              BOOK A TABLE
            </span>
          </motion.button>
        </div>
      </div>

      {/* Safe area padding for mobile */}
      <div className="h-safe" />
    </motion.div>
  );
}
