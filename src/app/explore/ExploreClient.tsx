"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { Search, MapPin, Star, CheckCircle, MessageCircle, Loader2, Sparkles, TrendingUp } from "lucide-react";
import { useRouter } from "next/navigation";

// Types
interface Venue {
  id: string;
  name: string;
  username: string;
  image: string | null;
  address: string | null;
  jobTitle: string | null;
  subscriptionStatus: string;
  isPlatinum: boolean;
  hasActiveStory: boolean;
  coverPhoto: {
    id: string;
    imageUrl: string;
    caption: string | null;
  } | null;
}

interface ExploreClientProps {
  session: any;
}

// Categories
const CATEGORIES = [
  { id: "Semua", label: "Semua", icon: Sparkles },
  { id: "Club", label: "Club", icon: Sparkles },
  { id: "Karaoke", label: "Karaoke", icon: Sparkles },
  { id: "Bar", label: "Bar", icon: Sparkles },
  { id: "Spa", label: "Spa", icon: Sparkles },
  { id: "Rooftop", label: "Rooftop", icon: Sparkles },
];

// Cities
const CITIES = [
  "Semua",
  "Jakarta",
  "Bali",
  "Surabaya",
  "Medan",
  "Bandung",
  "Yogyakarta",
  "Makassar",
];

export default function ExploreClient({ session }: ExploreClientProps) {
  const router = useRouter();
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("Semua");
  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  // Debounce search query
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchQuery);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch venues
  const fetchVenues = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (debouncedQuery) params.set("q", debouncedQuery);
      if (selectedCity !== "Semua") params.set("city", selectedCity);
      if (selectedCategory !== "Semua") params.set("category", selectedCategory);

      const response = await fetch(`/api/explore?${params.toString()}`);
      const data = await response.json();

      if (data.success) {
        setVenues(data.data);
      }
    } catch (error) {
      console.error("Failed to fetch venues:", error);
    } finally {
      setLoading(false);
    }
  }, [debouncedQuery, selectedCity, selectedCategory]);

  useEffect(() => {
    fetchVenues();
  }, [fetchVenues]);

  return (
    <div className="min-h-screen bg-deep-black text-soft-white pt-20 pb-12">
      {/* Sticky Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-16 z-40 bg-deep-black/95 backdrop-blur-md border-b border-metallic-gold/20 py-4"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row gap-4">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-metallic-gold" aria-hidden="true" />
              <input
                type="text"
                placeholder="Cari venue名称..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Cari venue berdasarkan nama"
                className="w-full pl-12 pr-4 py-3 bg-obsidian border border-gray-700 rounded-xl text-soft-white placeholder-gray-500 focus:outline-none focus:border-metallic-gold focus:ring-1 focus:ring-metallic-gold transition-all"
              />
            </div>

            {/* City Dropdown */}
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" aria-hidden="true" />
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                aria-label="Pilih kota"
                className="w-full sm:w-48 pl-10 pr-8 py-3 bg-obsidian border border-gray-700 rounded-xl text-soft-white appearance-none cursor-pointer focus:outline-none focus:border-metallic-gold focus:ring-1 focus:ring-metallic-gold transition-all"
              >
                {CITIES.map((city) => (
                  <option key={city} value={city} className="bg-obsidian">
                    {city}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Category Pills */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category.id;
            return (
              <motion.button
                key={category.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(category.id)}
                aria-pressed={isActive}
                aria-label={`Filter ${category.label}`}
                className={`px-6 py-2.5 rounded-full font-medium text-sm transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-metallic-gold to-yellow-500 text-deep-black shadow-[0_0_20px_rgba(212,175,55,0.4)]"
                    : "bg-obsidian border border-gray-700 text-gray-300 hover:border-metallic-gold hover:text-metallic-gold"
                }`}
              >
                {category.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Results Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {loading ? (
          /* Skeleton Loading */
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            {[...Array(10)].map((_, i) => (
              <div
                key={i}
                className="aspect-[9/16] rounded-2xl bg-obsidian animate-pulse"
              />
            ))}
          </div>
        ) : venues.length > 0 ? (
          /* Venue Grid */
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {venues.map((venue) => (
              <VenueCard key={venue.id} venue={venue} />
            ))}
          </motion.div>
        ) : (
          /* Empty State */
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-obsidian border border-gray-800 mb-6">
              <Search className="h-10 w-10 text-gray-600" />
            </div>
            <h3 className="text-xl font-bold text-soft-white mb-2">
              Maaf, destinasi belum ditemukan
            </h3>
            <p className="text-gray-500 mb-8">
              Coba kota atau kategori lain
            </p>
            <button
              onClick={() => {
                setSearchQuery("");
                setSelectedCity("Semua");
                setSelectedCategory("Semua");
              }}
              className="px-8 py-3 bg-gradient-to-r from-metallic-gold to-yellow-500 text-deep-black font-bold rounded-xl hover:shadow-[0_0_30px_rgba(212,175,55,0.4)] transition-all flex items-center gap-2 mx-auto"
            >
              <TrendingUp className="h-5 w-5" />
              Lihat Semua Tempat Terpopuler
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}

// Venue Card Component
function VenueCard({ venue }: { venue: Venue }) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="relative aspect-[9/16] rounded-2xl overflow-hidden cursor-pointer group"
    >
      {/* Background Image */}
      <div className="absolute inset-0">
        {venue.coverPhoto ? (
          <Image
            src={venue.coverPhoto.imageUrl}
            alt={venue.name || "Venue"}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
            className="object-cover transition-transform duration-500 group-hover:scale-110"
            placeholder="blur"
            blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAwMEAwMEBQgFBQQEBQoHBwYIDAoMCwsKCwsNDhIQDQ4RDgsLEBYQERMUFRUVDA8XGBYUGBIUFRT/2wBDAQMEBAUEBQkFBQkUDQsNFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBQUFBT/wAARCAAIAAoDASIAAhEBAxEB/8QAFgABAQEAAAAAAAAAAAAAAAAAAAUH/8QAIhAAAgEDAwUBAAAAAAAAAAAAAQIDAAQRBRIhBhMiMUFR/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAZEQACAwEAAAAAAAAAAAAAAAABAgADESH/2gAMAwEAAhEDEEA/AKrp3W+o6ZqFve2l7NBNbyCSORGIZWHQg+CK9S+G/xW1vWdc0/Tb69mmhubhIpA7E5BPetfTfwV0vQ9bttU0/VLq4ntXWSOOSMBWI7ZB+a5b0/TbXR7yGzs4Egt4ECRxqOFA+D+d0rFstjK0kkk0kkkkkkkkkkkkn/2Q=="
          />
        ) : (
          <div className="w-full h-full bg-obsidian flex items-center justify-center">
            <Sparkles className="h-12 w-12 text-gray-700" />
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

        {/* Active Story Border Animation */}
        {venue.hasActiveStory && (
          <div className="absolute inset-0 rounded-2xl border-2 border-metallic-gold animate-pulse" />
        )}
      </div>

      {/* Content */}
      <div className="absolute inset-0 p-4 flex flex-col justify-end">
        {/* Verified Badge */}
        {venue.isPlatinum && (
          <div className="absolute top-3 right-3">
            <div className="flex items-center gap-1 px-2 py-1 bg-metallic-gold/20 backdrop-blur-sm rounded-full border border-metallic-gold/50">
              <CheckCircle className="h-3 w-3 text-metallic-gold" />
              <span className="text-[10px] font-bold text-metallic-gold">Verified</span>
            </div>
          </div>
        )}

        {/* Venue Info */}
        <div className="space-y-1">
          <h3 className="font-bold text-soft-white text-sm leading-tight line-clamp-2">
            {venue.name || venue.username}
          </h3>

          {/* Category & City */}
          <div className="flex items-center gap-2 text-xs text-gray-400">
            {venue.jobTitle && (
              <span className="bg-white/10 px-2 py-0.5 rounded-full">
                {venue.jobTitle}
              </span>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className={`h-3 w-3 ${
                  i < 4
                    ? "fill-metallic-gold text-metallic-gold"
                    : "fill-gray-600 text-gray-600"
                }`}
              />
            ))}
          </div>

          {/* City Badge */}
          {venue.address && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <MapPin className="h-3 w-3" />
              <span className="truncate">{venue.address}</span>
            </div>
          )}
        </div>

        {/* Hover Actions */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : 10 }}
          transition={{ duration: 0.2 }}
          className="absolute bottom-4 left-4 right-4"
        >
          <button
            onClick={() => (window.location.href = `/${venue.username}`)}
            className="w-full py-2.5 bg-metallic-gold text-deep-black font-bold text-sm rounded-xl hover:bg-yellow-400 transition-colors flex items-center justify-center gap-2"
          >
            <MessageCircle className="h-4 w-4" />
            WhatsApp Booking
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}
