"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Star, CheckCircle, MapPin, Phone, Globe, Clock, Shirt, Music, 
  Sofa, Car, Cigarette, DoorOpen, Bookmark, Share2, MessageCircle, 
  Eye, X, ZoomIn, ChevronLeft, ChevronRight, Sparkles
} from "lucide-react";
import { useRouter } from "next/navigation";

// Types
interface Post {
  id: string;
  imageUrl: string;
  caption: string | null;
  type: string;
  createdAt: Date;
}

interface Venue {
  id: string;
  name: string | null;
  username: string | null;
  image: string | null;
  bio: string | null;
  address: string | null;
  phoneNumber: string | null;
  showPhoneOnProfile: boolean;
  jobTitle: string | null;
  website: string | null;
  subscriptionStatus: string;
  isPlatinum: boolean;
  role: string;
  createdAt: Date;
  posts: Post[];
  stories: Post[];
  feedPosts: Post[];
}

interface VenueDetailClientProps {
  venue: Venue;
}

// Mock facilities - in real app, this would be stored in database
const FACILITIES = [
  { id: "vip", name: "VIP Sofa", icon: Sofa },
  { id: "valet", name: "Valet Parking", icon: Car },
  { id: "smoking", name: "Smoking Area", icon: Cigarette },
  { id: "private", name: "Private Room", icon: DoorOpen },
];

// Mock operational hours - in real app, stored in database
const OPERATIONAL_HOURS = {
  monday: { open: "20:00", close: "03:00", closed: false },
  tuesday: { open: "20:00", close: "03:00", closed: false },
  wednesday: { open: "20:00", close: "03:00", closed: false },
  thursday: { open: "20:00", close: "04:00", closed: false },
  friday: { open: "20:00", close: "04:00", closed: false },
  saturday: { open: "20:00", close: "04:00", closed: false },
  sunday: { open: "18:00", close: "02:00", closed: false },
};

// Mock music genres
const MUSIC_GENRES = ["R&B", "Hip Hop", "Techno", "House", "Pop"];

// Mock dress codes
const DRESS_CODES = ["Smart Casual", "Dress to Impress", "Formal"];

export default function VenueDetailClient({ venue }: VenueDetailClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"overview" | "facilities" | "prices">("overview");
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [lightboxImage, setLightboxImage] = useState<string | null>(null);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);

  // Get cover photo (first feed post or placeholder)
  const coverPhoto = venue.feedPosts[0]?.imageUrl || venue.image || "";
  
  // All images for gallery (stories + feed)
  const allImages = [
    ...venue.stories.map(p => ({ ...p, isStory: true })),
    ...venue.feedPosts.map(p => ({ ...p, isStory: false })),
  ];

  // Handle WhatsApp booking with tracking
  const handleWhatsAppBooking = async () => {
    if (!venue.phoneNumber) return;

    // Track click for analytics (optional)
    try {
      await fetch("/api/analytics/track-click", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          venueId: venue.id,
          venueName: venue.name,
          clickType: "whatsapp_booking",
        }),
      });
    } catch (e) {
      console.log("Analytics tracking failed", e);
    }

    // Redirect to WhatsApp
    const message = encodeURIComponent(
      `Halo, saya ingin reservasi di ${venue.name} via AfterNightID.`
    );
    window.open(`https://wa.me/${venue.phoneNumber}?text=${message}`, "_blank");
  };

  // Handle share
  const handleShare = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: venue.name || "Venue",
          text: `Check out ${venue.name} on AfterNightID`,
          url,
        });
      } catch (e) {
        console.log("Share cancelled");
      }
    } else {
      // Fallback: copy to clipboard
      await navigator.clipboard.writeText(url);
      alert("Link copied to clipboard!");
    }
  };

  // Open lightbox
  const openLightbox = (index: number) => {
    setCurrentImageIndex(index);
    setLightboxImage(allImages[index].imageUrl);
  };

  // Next/prev image in lightbox
  const nextImage = () => {
    const nextIndex = (currentImageIndex + 1) % allImages.length;
    setCurrentImageIndex(nextIndex);
    setLightboxImage(allImages[nextIndex].imageUrl);
  };

  const prevImage = () => {
    const prevIndex = (currentImageIndex - 1 + allImages.length) % allImages.length;
    setCurrentImageIndex(prevIndex);
    setLightboxImage(allImages[prevIndex].imageUrl);
  };

  // Generate mock profile views (for demo) - using useMemo for stability
  const profileViews = useMemo(() => Math.floor(Math.random() * 2000) + 100, []);

  return (
    <div className="min-h-screen bg-deep-black text-soft-white">
      {/* Cover Hero Section */}
      <div className="relative h-[50vh] md:h-[60vh]">
        {coverPhoto ? (
          <Image
            src={coverPhoto}
            alt={venue.name || "Venue"}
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
          aria-label="Kembali ke halaman sebelumnya"
          className="absolute top-20 left-4 z-10 p-2 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors touch-target flex items-center justify-center"
        >
          <ChevronLeft className="h-6 w-6 text-white" />
        </button>

        {/* Share Button */}
        <button
          onClick={handleShare}
          aria-label="Bagikan profil venue"
          className="absolute top-20 right-4 z-10 p-2 bg-black/50 backdrop-blur-sm rounded-full hover:bg-black/70 transition-colors touch-target flex items-center justify-center"
        >
          <Share2 className="h-5 w-5 text-white" />
        </button>

        {/* Venue Info Overlay */}
        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="max-w-6xl mx-auto">
            {/* Verified Badge */}
            {venue.isPlatinum && (
              <div className="inline-flex items-center gap-1 px-3 py-1 bg-metallic-gold/20 backdrop-blur-sm rounded-full border border-metallic-gold/50 mb-3">
                <CheckCircle className="h-4 w-4 text-metallic-gold" />
                <span className="text-sm font-bold text-metallic-gold">Verified Platinum</span>
              </div>
            )}

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-black font-serif mb-2">
              {venue.name}
            </h1>

            {/* Category & Rating */}
            <div className="flex flex-wrap items-center gap-4">
              {venue.jobTitle && (
                <span className="bg-white/10 px-3 py-1 rounded-full text-sm">
                  {venue.jobTitle}
                </span>
              )}
              
              {/* Rating Stars */}
              <div className="flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`h-5 w-5 ${
                      i < 4
                        ? "fill-metallic-gold text-metallic-gold"
                        : "fill-gray-600 text-gray-600"
                    }`}
                  />
                ))}
                <span className="ml-1 text-sm text-gray-400">4.8</span>
              </div>
            </div>
          </div>
 </div>
             </div>

      {/* Trust Signals for Platinum */}
      {venue.isPlatinum && (
        <div className="max-w-6xl mx-auto px-4 -mt-4 relative z-10">
          <div className="flex items-center gap-2 bg-obsidian/80 backdrop-blur-md border border-metallic-gold/20 px-4 py-2 rounded-full inline-flex">
            <Eye className="h-4 w-4 text-metallic-gold" />
            <span className="text-sm text-gray-300">
              <span className="text-metallic-gold font-bold">{profileViews.toLocaleString()}</span> people viewed this venue this week
            </span>
          </div>
        </div>
      )}

      {/* Action Bar (Sticky) */}
      <div className="sticky top-16 z-40 bg-deep-black/95 backdrop-blur-md border-b border-gray-800 py-4">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* WhatsApp Booking Button */}
            <button
              onClick={handleWhatsAppBooking}
              disabled={!venue.phoneNumber}
              className={`flex-1 py-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all ${
                venue.isPlatinum
                  ? "bg-gradient-to-r from-metallic-gold to-yellow-500 text-deep-black shadow-[0_0_30px_rgba(212,175,55,0.4)] hover:scale-[1.02]"
                  : "bg-metallic-gold text-deep-black hover:bg-yellow-400"
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              <MessageCircle className="h-5 w-5" />
              Direct Booking via WhatsApp
            </button>

            {/* Location Button */}
            {venue.address && (
              <button className="px-6 py-4 border border-gray-700 rounded-xl font-medium flex items-center justify-center gap-2 hover:border-metallic-gold hover:text-metallic-gold transition-colors">
                <MapPin className="h-5 w-5" />
                Lihat Lokasi
              </button>
            )}

            {/* Bookmark Button */}
            <button
              onClick={() => setIsBookmarked(!isBookmarked)}
              className={`p-4 border rounded-xl transition-colors ${
                isBookmarked
                  ? "bg-metallic-gold/20 border-metallic-gold text-metallic-gold"
                  : "border-gray-700 hover:border-metallic-gold hover:text-metallic-gold"
              }`}
            >
              <Bookmark className={`h-5 w-5 ${isBookmarked ? "fill-metallic-gold" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Information Tabs */}
        <div className="mb-8">
            {/* Tab Buttons */}
          <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
            {(["overview", "facilities", "prices"] as const).map((tab) => (
              <motion.button
                key={tab}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveTab(tab)}
                aria-pressed={activeTab === tab}
                className={`px-6 py-3 rounded-full font-medium whitespace-nowrap transition-all ${
                  activeTab === tab
                    ? "bg-metallic-gold text-deep-black"
                    : "bg-obsidian border border-gray-700 text-gray-300 hover:border-metallic-gold"
                }`}
              >
                {tab === "overview" && "Overview"}
                {tab === "facilities" && "Facilities"}
                {tab === "prices" && "Price List"}
              </motion.button>
            ))}
          </div>

          {/* Tab Content */}
          <AnimatePresence mode="wait">
            {activeTab === "overview" && (
              <motion.div
                key="overview"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-6"
              >
                {/* Description */}
                {venue.bio && (
                  <div className="bg-obsidian rounded-2xl p-6 border border-gray-800">
                    <h3 className="font-bold text-lg mb-3 text-metallic-gold">About</h3>
                    <p className="text-gray-300 leading-relaxed">{venue.bio}</p>
                  </div>
                )}

                {/* Operational Hours */}
                <div className="bg-obsidian rounded-2xl p-6 border border-gray-800">
                  <h3 className="font-bold text-lg mb-3 text-metallic-gold flex items-center gap-2">
                    <Clock className="h-5 w-5" />
                    Jam Operasional
                  </h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                    {Object.entries(OPERATIONAL_HOURS).map(([day, hours]) => (
                      <div key={day} className="flex justify-between">
                        <span className="text-gray-400 capitalize">{day}</span>
                        <span className={hours.closed ? "text-red-400" : "text-soft-white"}>
                          {hours.closed ? "Tutup" : `${hours.open} - ${hours.close}`}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Dress Code */}
                <div className="bg-obsidian rounded-2xl p-6 border border-gray-800">
                  <h3 className="font-bold text-lg mb-3 text-metallic-gold flex items-center gap-2">
                    <Shirt className="h-5 w-5" />
                    Dress Code
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {DRESS_CODES.map((code) => (
                      <span
                        key={code}
                        className="px-4 py-2 bg-white/5 rounded-full text-gray-300"
                      >
                        {code}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Music Genre */}
                <div className="bg-obsidian rounded-2xl p-6 border border-gray-800">
                  <h3 className="font-bold text-lg mb-3 text-metallic-gold flex items-center gap-2">
                    <Music className="h-5 w-5" />
                    Genre Musik
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {MUSIC_GENRES.map((genre) => (
                      <span
                        key={genre}
                        className="px-4 py-2 bg-white/5 rounded-full text-gray-300"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Contact Info */}
                <div className="bg-obsidian rounded-2xl p-6 border border-gray-800">
                  <h3 className="font-bold text-lg mb-3 text-metallic-gold">Contact</h3>
                  <div className="space-y-3">
                    {venue.phoneNumber && (
                      <a
                        href={`tel:${venue.phoneNumber}`}
                        className="flex items-center gap-3 text-gray-300 hover:text-metallic-gold transition-colors"
                      >
                        <Phone className="h-5 w-5" />
                        {venue.phoneNumber}
                      </a>
                    )}
                    {venue.website && (
                      <a
                        href={venue.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-3 text-gray-300 hover:text-metallic-gold transition-colors"
                      >
                        <Globe className="h-5 w-5" />
                        {venue.website.replace("https://", "")}
                      </a>
                    )}
                    {venue.address && (
                      <div className="flex items-center gap-3 text-gray-300">
                        <MapPin className="h-5 w-5" />
                        {venue.address}
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === "facilities" && (
              <motion.div
                key="facilities"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {FACILITIES.map((facility) => (
                    <div
                      key={facility.id}
                      className="bg-obsidian rounded-2xl p-6 border border-gray-800 text-center hover:border-metallic-gold transition-colors"
                    >
                      <facility.icon className="h-8 w-8 text-metallic-gold mx-auto mb-3" />
                      <span className="text-gray-300">{facility.name}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === "prices" && (
              <motion.div
                key="prices"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
              >
                <p className="text-gray-400 text-center py-8">
                  Price list will be available soon. Contact venue for more information.
                </p>
                {/* 
                In real implementation, this would show uploaded price list images
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {priceListImages.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => openLightbox(idx)}
                      className="relative aspect-[3/4] rounded-xl overflow-hidden group"
                    >
                      <Image
                        src={img}
                        alt="Price List"
                        fill
                        className="object-cover group-hover:scale-105 transition-transform"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                        <ZoomIn className="h-8 w-8 text-white" />
                      </div>
                    </button>
                  ))}
                </div>
                */}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Vibe Gallery */}
        <div>
          <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
            Vibe Gallery
            <span className="text-sm font-normal text-gray-500 bg-gray-900 px-2 py-0.5 rounded-full">
              {allImages.length}
            </span>
          </h2>

          {allImages.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {allImages.map((post, idx) => (
                <button
                  key={post.id}
                  onClick={() => openLightbox(idx)}
                  className="relative aspect-[9/16] rounded-xl overflow-hidden group"
                >
                  <Image
                    src={post.imageUrl}
                    alt={post.caption || "Vibe"}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  
                  {/* Story Badge */}
                  {post.isStory && (
                    <div className="absolute top-2 left-2 px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-[10px] font-bold text-white">
                      STORY
                    </div>
                  )}

                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ZoomIn className="h-6 w-6 text-white" />
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-20 bg-obsidian/50 rounded-2xl border border-gray-800 border-dashed">
              <Sparkles className="h-12 w-12 text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500">No posts yet.</p>
            </div>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      <AnimatePresence>
        {lightboxImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center"
            onClick={() => setLightboxImage(null)}
          >
            {/* Close Button */}
            <button
              className="absolute top-4 right-4 p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors z-10"
              onClick={() => setLightboxImage(null)}
            >
              <X className="h-6 w-6 text-white" />
            </button>

            {/* Navigation */}
            {allImages.length > 1 && (
              <>
                <button
                  className="absolute left-4 p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    prevImage();
                  }}
                >
                  <ChevronLeft className="h-6 w-6 text-white" />
                </button>
                <button
                  className="absolute right-4 p-3 bg-white/10 rounded-full hover:bg-white/20 transition-colors"
                  onClick={(e) => {
                    e.stopPropagation();
                    nextImage();
                  }}
                >
                  <ChevronRight className="h-6 w-6 text-white" />
                </button>
              </>
            )}

            {/* Image */}
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="relative max-w-4xl max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <Image
                src={lightboxImage}
                alt="Gallery"
                width={800}
                height={1200}
                className="max-h-[90vh] w-auto object-contain"
              />
              
              {/* Caption */}
              {allImages[currentImageIndex]?.caption && (
                <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4">
                  <p className="text-white text-center">
                    {allImages[currentImageIndex].caption}
                  </p>
                </div>
              )}
            </motion.div>

            {/* Counter */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white/70">
              {currentImageIndex + 1} / {allImages.length}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
