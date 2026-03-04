"use client";

import { useEffect, useState, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Crown, Sparkles, Clock, Star } from "lucide-react";

// Import Swiper React components
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Pagination, Autoplay } from "swiper/modules";

// Import Swiper styles
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

interface Promo {
  id: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
  discount: string | null;
  badge: string | null;
  badgeLabel: string;
  venue: {
    id: string;
    name: string;
    category: string | null;
    tier: string;
  };
}

interface HeroSliderProps {
  promos: Promo[];
}

export default function HeroSlider({ promos }: HeroSliderProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Track impression when slide changes
  const handleSlideChange = useCallback((swiper: any) => {
    const currentSlide = swiper.slides[swiper.activeIndex];
    const promoId = currentSlide?.dataset?.promoId;
    
    if (promoId) {
      fetch("/api/promo/tracker", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "impression",
          promoId,
        }),
      }).catch(console.error);
    }
  }, []);

  if (!mounted) {
    return (
      <div className="h-[50vh] md:h-[60vh] bg-obsidian animate-pulse rounded-2xl" />
    );
  }

  if (promos.length === 0) {
    return null;
  }

  return (
    <div className="relative w-full h-[50vh] md:h-[60vh] rounded-2xl overflow-hidden">
      <Swiper
        modules={[Navigation, Pagination, Autoplay]}
        slidesPerView={1}
        navigation={{
          prevEl: ".swiper-button-prev",
          nextEl: ".swiper-button-next",
        }}
        pagination={{
          clickable: true,
          bulletClass: "swiper-pagination-bullet !bg-metallic-gold !opacity-50",
          bulletActiveClass: "!bg-metallic-gold !opacity-100",
        }}
        autoplay={{
          delay: 5000,
          disableOnInteraction: false,
        }}
        onSlideChange={handleSlideChange}
        className="h-full"
      >
        {promos.map((promo, index) => (
          <SwiperSlide key={promo.id} data-promo-id={promo.id}>
            <Link href={`/venues/${promo.venue.id}`}>
              <div className="relative h-full w-full">
                {/* Background Image */}
                {promo.imageUrl ? (
                  <Image
                    src={promo.imageUrl}
                    alt={promo.title}
                    fill
                    className="object-cover"
                    priority={index === 0}
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-metallic-gold/30 via-purple-900/50 to-deep-black" />
                )}

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-deep-black/50 to-transparent" />

                {/* Content */}
                <div className="absolute bottom-0 left-0 right-0 p-8">
                  <div className="max-w-4xl mx-auto">
                    {/* Badge */}
                    {promo.badgeLabel && (
                      <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="inline-flex items-center gap-2 px-4 py-2 bg-metallic-gold/20 backdrop-blur-sm rounded-full border border-metallic-gold/50 mb-4"
                      >
                        {promo.badge === "Limited Time" && <Clock className="h-4 w-4 text-metallic-gold" />}
                        {promo.badge === "Member Only" && <Star className="h-4 w-4 text-metallic-gold" />}
                        {promo.badge === "New" && <Sparkles className="h-4 w-4 text-metallic-gold" />}
                        {promo.badge === "Hot" && <span className="text-lg">🔥</span>}
                        {promo.badge === "Exclusive" && <Crown className="h-4 w-4 text-metallic-gold" />}
                        <span className="text-sm font-bold text-metallic-gold">
                          {promo.badgeLabel}
                        </span>
                      </motion.div>
                    )}

                    {/* Title & Description */}
                    <motion.h2
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.3 }}
                      className="text-3xl md:text-5xl font-black text-soft-white mb-2"
                    >
                      {promo.title}
                    </motion.h2>

                    {promo.description && (
                      <motion.p
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.4 }}
                        className="text-gray-300 text-lg mb-4 line-clamp-2"
                      >
                        {promo.description}
                      </motion.p>
                    )}

                    {/* Discount & Venue Info */}
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 }}
                      className="flex flex-wrap items-center gap-4"
                    >
                      {promo.discount && (
                        <span className="px-4 py-2 bg-metallic-gold text-deep-black font-bold text-lg rounded-xl">
                          {promo.discount}
                        </span>
                      )}
                      <div className="flex items-center gap-2 text-gray-400">
                        <Crown className={`h-4 w-4 ${
                          promo.venue.tier === "platinum" ? "text-purple-400" :
                          promo.venue.tier === "gold" ? "text-metallic-gold" :
                          "text-gray-500"
                        }`} />
                        <span>{promo.venue.name}</span>
                        {promo.venue.category && (
                          <span className="text-gray-500">• {promo.venue.category}</span>
                        )}
                      </div>
                    </motion.div>
                  </div>
                </div>
              </div>
            </Link>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Custom Navigation Buttons */}
      <div className="swiper-button-prev !text-white !bg-black/50 !backdrop-blur-sm !w-12 !h-12 !rounded-full !left-4 after:!text-xl" />
      <div className="swiper-button-next !text-white !bg-black/50 !backdrop-blur-sm !w-12 !h-12 !rounded-full !right-4 after:!text-xl" />

      {/* Custom Pagination */}
      <div className="swiper-pagination !bottom-8" />
    </div>
  );
}
