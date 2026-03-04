"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Star,
  MapPin,
  Phone,
  Globe,
  Clock,
  Share2,
  Heart,
  X,
  ChevronLeft,
  Eye,
  Sofa,
  Car,
  Cigarette,
  DoorOpen,
  Wine,
  Utensils,
  Music,
  Users,
  Ticket,
  Sparkles,
  Send,
} from "lucide-react";
import { useRouter } from "next/navigation";
import BookingBar from "@/components/venue/BookingBar";
import BookingModal from "@/components/venue/BookingModal";
import LiveChatWidget from "@/components/venue/LiveChatWidget";
import HeartAnimation from "@/components/venue/HeartAnimation";

// Types (matching Prisma schema)
interface Owner {
  id: string;
  name: string | null;
  username: string | null;
  image: string | null;
  email: string | null;
}

interface Review {
  id: string;
  rating: number;
  comment: string | null;
  photos: string[];
  isVerified: boolean;
  createdAt: Date;
  user: {
    id: string;
    name: string | null;
    username: string | null;
    image: string | null;
  };
}

interface Venue {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  phone: string | null;
  whatsapp: string | null;
  coverImage: string | null;
  gallery: string[];
  openingTime: string | null;
  closingTime: string | null;
  isVerified: boolean;
  isActive: boolean;
  tier: string;
  category: string | null;
  facilities: string[];
  latitude: number | null;
  longitude: number | null;
  owner: Owner | null;
  reviews: Review[];
  createdAt: Date;
}

interface Promo {
  id: string;
  title: string;
  description: string;
  imageUrl: string;
  discount?: string;
  endDate: string;
}

interface VenueDetailClientProps {
  venue: Venue;
  promos: Promo[];
  averageRating: number;
  reviewCount: number;
  priceRange: {
    min: number;
    max: number;
    currency: string;
  };
  amenities: string[];
}

// Facility icons mapping
const FACILITY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  "vip sofa": Sofa,
  "valet": Car,
  "smoking": Cigarette,
  "private room": DoorOpen,
  "wine": Wine,
  "food": Utensils,
  "music": Music,
  "capacity": Users,
  "reservation": Ticket,
};

// Format price to IDR
const formatPrice = (price: number) => {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
};

// Mock live stream data (in real app, would come from API)
const MOCK_LIVE_STREAM = {
  isLive: false,
  streamUrl: "",
  viewerCount: 0,
};

export default function VenueDetailClient({
  venue,
  promos,
  averageRating,
  reviewCount,
  priceRange,
  amenities,
}: VenueDetailClientProps) {
  const router = useRouter();
  const heroRef = useRef<HTMLDivElement>(null);
  
  // Parallax scroll effects
  const { scrollY } = useScroll();
  const heroScale = useTransform(scrollY, [0, 500], [1, 0.8]);
  const heroOpacity = useTransform(scrollY, [0, 300], [1, 0.5]);
  
  // State
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLive, setIsLive] = useState(MOCK_LIVE_STREAM.isLive);
  const [viewerCount, setViewerCount] = useState(MOCK_LIVE_STREAM.viewerCount);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [showHeartAnimation, setShowHeartAnimation] = useState(false);

  // Handle share
  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: venue.name,
          text: `Check out ${venue.name} on AfterNightID`,
          url,
        });
      } catch (e) {
        console.log("Share cancelled");
      }
    } else {
      await navigator.clipboard.writeText(url);
      alert("Link copied to clipboard!");
    }
  };

  // Handle like with animation
  const handleLike = () => {
    setLikeCount(prev => prev + 1);
    setShowHeartAnimation(true);
    setTimeout(() => setShowHeartAnimation(false), 1000);
  };

  // Simulate live stream toggle (for demo)
  const toggleLiveStream = () => {
    setIsLive(!isLive);
    setViewerCount(isLive ? 0 : Math.floor(Math.random() * 500) + 100);
  };

  return (
    <div className="min-h-screen bg-deep-black text-soft-white">
      {/* Parallax Hero Section */}
      <motion.div
        ref={heroRef}
        style={{ scale: heroScale, opacity: heroOpacity }}
        className="relative h-[60vh] md:h-[70vh] overflow-hidden"
      >
        {/* Cover Image or Live Stream */}
        {isLive ? (
          <div className="relative w-full h-full bg-black">
            {/* Video Player Placeholder - In real app, use video.js or react-player */}
            <div className="absolute inset-0 flex items-center justify-center bg-obsidian">
              <div className="text-center">
                <div className="w-16 h-16 border-4 border-metallic-gold border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-gray-400">Live Stream Active</p>
              </div>
            </div>
            
            {/* Live Badge */}
            <motion.div
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="absolute top-24 left-4 z-20 flex items-center gap-2 px-3 py-1.5 bg-red-600 rounded-full"
            >
              <span className="w-2 h-2 bg-white rounded-full animate-pulse" />
              <span className="text-sm font-bold text-white">LIVE</span>
            </motion.div>

            {/* Viewer Count */}
            <div className="absolute top-24 right-4 z-20 flex items-center gap-2 px-3 py-1.5 bg-black/60 backdrop-blur-sm rounded-full">
              <Eye className="h-4 w-4 text-metallic-gold" />
              <span className="text-sm text-white">{viewerCount.toLocaleString()}</span>
            </div>
          </div>
        ) : venue.coverImage ? (
          <Image
            src={venue.coverImage}
            alt={venue.name}
            fill
            priority
            className="object-cover"
          />
        ) : (
          <div className="w-full h-full bg-obsidian flex items-center justify-center">
            <Sparkles className="h-20 w-20 text-gray-700" />
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-deep-black via-deep-black/50 to-transparent" />

        {/* Back Button */}
        <button
          onClick={() => router.back()}
          aria-label="Kembali"
          className="absolute top-20 left-4 z-10 p-2 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors"
        >
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>

        {/* Share & Like Buttons */}
        <div className="absolute top-20 right-4 z-10 flex gap-2">
          <button
            onClick={handleShare}
            aria-label="Bagikan"
            className="p-2 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors"
          >
            <Share2 className="h-5 w-5 text-white" />
          </button>
          <button
            onClick={handleLike}
            aria-label="Suka"
            className="p-2 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors relative"
          >
            <Heart className={`h-5 w-5 ${likeCount > 0 ? "fill-red-500 text-red-500" : "text-white"}`} />
            <AnimatePresence>
              {showHeartAnimation && (
                <HeartAnimation onComplete={() => {}} />
              )}
            </AnimatePresence>
          </button>
        </div>

        {/* Demo Live Toggle (for testing) */}
        <button
          onClick={toggleLiveStream}
          className="absolute top-36 right-4 z-10 px-3 py-1 bg-metallic-gold/20 backdrop-blur-sm rounded-full text-xs text-metallic-gold border border-metallic-gold/30"
        >
          {isLive ? "End Live" : "Go Live"}
        </button>

        {/* Venue Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Verified & Tier Badges */}
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {venue.isVerified && (
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-metallic-gold/20 backdrop-blur-sm rounded-full border border-metallic-gold/50">
                  <Sparkles className="h-4 w-4 text-metallic-gold" />
                  <span className="text-sm font-bold text-metallic-gold">Verified</span>
                </div>
              )}
              {venue.tier === "platinum" && (
                <div className="inline-flex items-center gap-1 px-3 py-1 bg-purple-600/20 backdrop-blur-sm rounded-full border border-purple-500/50">
                  <span className="text-sm font-bold text-purple-400">PLATINUM</span>
                </div>
              )}
              {venue.category && (
                <span className="bg-white/10 px-3 py-1 rounded-full text-sm text-gray-300">
                  {venue.category}
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-5xl font-black font-serif mb-3">
              {venue.name}
            </h1>

            {/* Rating & Reviews */}
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < Math.round(averageRating)
                        ? "fill-metallic-gold text-metallic-gold"
                        : "fill-gray-600 text-gray-600"
                    }`}
                  />
                ))}
                <span className="ml-1 text-sm text-gray-400">
                  {averageRating.toFixed(1)} ({reviewCount} reviews)
                </span>
              </div>
              
              {venue.address && (
                <div className="flex items-center gap-1 text-gray-400">
                  <MapPin className="h-4 w-4" />
                  <span className="text-sm">{venue.address}</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Live Chat Widget (only when live) */}
      <AnimatePresence>
        {isLive && (
          <LiveChatWidget
            sessionId={venue.id}
            venueName={venue.name}
            isOwner={false}
          />
        )}
      </AnimatePresence>

      {/* Content Section */}
      <div className="max-w-6xl mx-auto px-4 py-8 pb-32">
        {/* Active Promos Banner */}
        <AnimatePresence>
          {promos.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mb-8 p-4 bg-gradient-to-r from-metallic-gold/20 to-purple-600/20 rounded-2xl border border-metallic-gold/30"
            >
              <div className="flex items-center gap-3">
                <div className="p-2 bg-metallic-gold/20 rounded-lg">
                  <Sparkles className="h-5 w-5 text-metallic-gold" />
                </div>
                <div>
                  <h3 className="font-bold text-metallic-gold">{promos[0].title}</h3>
                  <p className="text-sm text-gray-400">{promos[0].description}</p>
                </div>
                {promos[0].discount && (
                  <span className="ml-auto px-3 py-1 bg-metallic-gold text-deep-black font-bold rounded-full">
                    {promos[0].discount}
                  </span>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Description */}
        {venue.description && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              About
            </h2>
            <p className="text-gray-300 leading-relaxed text-lg">
              {venue.description}
            </p>
          </div>
        )}

        {/* Operational Hours */}
        <div className="mb-8 bg-obsidian rounded-2xl p-6 border border-gray-800">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-metallic-gold">
            <Clock className="h-5 w-5" />
            Jam Operasional
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {venue.openingTime && venue.closingTime ? (
              <div className="col-span-2 md:col-span-4 flex justify-center">
                <span className="text-soft-white text-lg">
                  {venue.openingTime} - {venue.closingTime}
                </span>
              </div>
            ) : (
              <p className="text-gray-400">Jam operasional belum tersedia</p>
            )}
          </div>
        </div>

        {/* Amenities / Facilities */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            Amenities
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {amenities.map((amenity, idx) => {
              const IconComponent = FACILITY_ICONS[amenity.toLowerCase()] || Sofa;
              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  className="bg-obsidian rounded-2xl p-4 border border-gray-800 hover:border-metallic-gold/50 transition-colors text-center"
                >
                  <IconComponent className="h-8 w-8 text-metallic-gold mx-auto mb-2" />
                  <span className="text-gray-300 text-sm">{amenity}</span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Contact Info */}
        <div className="mb-8 bg-obsidian rounded-2xl p-6 border border-gray-800">
          <h3 className="font-bold text-lg mb-4 text-metallic-gold">Contact</h3>
          <div className="space-y-3">
            {venue.phone && (
              <a
                href={`tel:${venue.phone}`}
                className="flex items-center gap-3 text-gray-300 hover:text-metallic-gold transition-colors"
              >
                <Phone className="h-5 w-5" />
                {venue.phone}
              </a>
            )}
            {venue.whatsapp && (
              <a
                href={`https://wa.me/${venue.whatsapp.replace(/[^0-9]/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 text-gray-300 hover:text-metallic-gold transition-colors"
              >
                <span className="text-lg">💬</span>
                WhatsApp
              </a>
            )}
            {venue.address && (
              <div className="flex items-start gap-3 text-gray-300">
                <MapPin className="h-5 w-5 mt-0.5" />
                <span>{venue.address}</span>
              </div>
            )}
          </div>
        </div>

        {/* Static Map (if coordinates exist) */}
        {venue.latitude && venue.longitude && (
          <div className="mb-8">
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              <MapPin className="h-6 w-6 text-metallic-gold" />
              Lokasi
            </h2>
            <div className="bg-obsidian rounded-2xl p-4 border border-gray-800">
              {/* Static map placeholder - in real app use mapbox or google maps static API */}
              <div className="aspect-video bg-dark-200 rounded-xl flex items-center justify-center relative overflow-hidden">
                <Image
                  src={`https://api.mapbox.com/styles/v1/mapbox/dark-v11/static/${venue.longitude},${venue.latitude},14,0/800x450?access_token=pk.demo`}
                  alt="Venue Location"
                  fill
                  className="object-cover"
                  onError={(e) => {
                    // Fallback to placeholder if map fails
                    e.currentTarget.style.display = 'none';
                  }}
                />
                <div className="absolute inset-0 flex items-center justify-center bg-obsidian">
                  <div className="text-center">
                    <MapPin className="h-12 w-12 text-metallic-gold mx-auto mb-2" />
                    <p className="text-gray-400">
                      {venue.latitude.toFixed(4)}, {venue.longitude.toFixed(4)}
                    </p>
                    <a
                      href={`https://www.google.com/maps/dir/?api=1&destination=${venue.latitude},${venue.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block mt-2 px-4 py-2 bg-metallic-gold text-deep-black font-bold rounded-lg hover:bg-yellow-400 transition-colors"
                    >
                      Buka di Google Maps
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Reviews Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
            Reviews
            <span className="text-sm font-normal text-gray-500 bg-gray-900 px-2 py-0.5 rounded-full">
              {reviewCount}
            </span>
          </h2>
          
          {venue.reviews.length > 0 ? (
            <div className="space-y-4">
              {venue.reviews.slice(0, 5).map((review) => (
                <div
                  key={review.id}
                  className="bg-obsidian rounded-2xl p-4 border border-gray-800"
                >
                  <div className="flex items-start gap-3">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden bg-gray-800">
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
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-soft-white">
                          {review.user.name || "Anonymous"}
                        </span>
                        {review.isVerified && (
                          <span className="text-xs text-metallic-gold">✓ Verified</span>
                        )}
                      </div>
                      <div className="flex items-center gap-1 mb-2">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`h-4 w-4 ${
                              i < review.rating
                                ? "fill-metallic-gold text-metallic-gold"
                                : "fill-gray-600 text-gray-600"
                            }`}
                          />
                        ))}
                      </div>
                      {review.comment && (
                        <p className="text-gray-300 text-sm">{review.comment}</p>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>Belum ada review untuk venue ini.</p>
            </div>
          )}
        </div>

        {/* Gallery */}
        {venue.gallery.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold mb-4 flex items-center gap-2">
              Gallery
              <span className="text-sm font-normal text-gray-500 bg-gray-900 px-2 py-0.5 rounded-full">
                {venue.gallery.length}
              </span>
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {venue.gallery.map((image, idx) => (
                <div
                  key={idx}
                  className="relative aspect-square rounded-xl overflow-hidden"
                >
                  <Image
                    src={image}
                    alt={`Gallery ${idx + 1}`}
                    fill
                    className="object-cover hover:scale-105 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Booking Bar */}
      <BookingBar
        venueId={venue.id}
        venueName={venue.name}
        priceRange={priceRange}
        onBookNow={() => setShowBookingModal(true)}
      />

      {/* Booking Modal */}
      <AnimatePresence>
        {showBookingModal && (
          <BookingModal
            venueId={venue.id}
            venueName={venue.name}
            priceRange={priceRange}
            onClose={() => setShowBookingModal(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
