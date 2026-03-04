"use client";

import { useState, useEffect, useCallback } from "react";
import { motion } from "framer-motion";
import { MapPin, Navigation, Loader2, Sparkles, RefreshCw } from "lucide-react";
import { VenueCardStory, VenueCardStoryGridSkeleton } from "@/components/home/VenueCardStory";
import { VenueCardSkeleton, VenueCardSkeletonGrid } from "@/components/home/VenueCardSkeleton";

// Types matching API response
interface NearMeVenue {
  id: string;
  name: string;
  category: string;
  coverImage: string | null;
  distanceKm: number;
  rating: number;
  reviewCount: number;
  tier: "free" | "silver" | "gold" | "platinum";
  isLive: boolean;
  isVerified: boolean;
}

interface NearMeResponse {
  venues: NearMeVenue[];
  type: "nearby" | "popular";
  userLocation?: { lat: number; lng: number };
  radius?: number;
  message?: string;
}

// Categories for filtering
const CATEGORIES = [
  { id: "all", label: "Semua" },
  { id: "club", label: "Club" },
  { id: "karaoke", label: "Karaoke" },
  { id: "bar", label: "Bar" },
  { id: "spa", label: "Spa" },
  { id: "rooftop", label: "Rooftop" },
];

export default function ExploreNearMeClient() {
  const [venues, setVenues] = useState<NearMeVenue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [radius, setRadius] = useState(5000);

  // Request user location
  const requestLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("Geolocation tidak didukung oleh browser ini");
      return;
    }

    setLoading(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationError(null);
      },
      (err) => {
        setLocationError(err.message);
        setLoading(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, []);

  // Fetch venues from near-me API
  const fetchVenues = useCallback(async () => {
    if (!userLocation) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const params = new URLSearchParams();
      params.set("lat", userLocation.lat.toString());
      params.set("lng", userLocation.lng.toString());
      params.set("radius", radius.toString());
      if (selectedCategory !== "all") {
        params.set("category", selectedCategory);
      }
      params.set("limit", "20");

      const response = await fetch(`/api/venues/near-me?${params.toString()}`);
      const data: NearMeResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Gagal mengambil data venue");
      }

      setVenues(data.venues);
    } catch (err: any) {
      console.error("Failed to fetch venues:", err);
      setError(err.message || "Terjadi kesalahan saat mengambil data");
    } finally {
      setLoading(false);
    }
  }, [userLocation, radius, selectedCategory]);

  // Initial location request
  useEffect(() => {
    requestLocation();
  }, [requestLocation]);

  // Fetch venues when location or filters change
  useEffect(() => {
    if (userLocation) {
      fetchVenues();
    }
  }, [userLocation, fetchVenues]);

  // Handle radius change
  const handleRadiusChange = (newRadius: number) => {
    setRadius(newRadius);
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white pt-20 pb-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="sticky top-16 z-40 bg-[#0a0a0a]/95 backdrop-blur-md border-b border-[#D4AF37]/20 py-4"
      >
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/30">
                <Navigation className="w-5 h-5 text-[#D4AF37]" />
              </div>
              <div>
                <h1 className="text-xl font-bold">Near Me</h1>
                <p className="text-xs text-gray-400">
                  {userLocation 
                    ? `${userLocation.lat.toFixed(4)}, ${userLocation.lng.toFixed(4)}`
                    : locationError || "Mencari lokasi..."
                  }
                </p>
              </div>
            </div>

            {/* Refresh Location Button */}
            <button
              onClick={requestLocation}
              className="p-2 rounded-lg bg-[#1a1a1a] border border-white/10 hover:border-[#D4AF37]/30 transition-colors"
            >
              <RefreshCw className="w-5 h-5 text-gray-400" />
            </button>
          </div>

          {/* Radius Selector */}
          <div className="mt-4 flex gap-2">
            {[1000, 3000, 5000, 10000].map((r) => (
              <button
                key={r}
                onClick={() => handleRadiusChange(r)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  radius === r
                    ? "bg-[#D4AF37] text-black"
                    : "bg-[#1a1a1a] border border-white/10 text-gray-400 hover:border-[#D4AF37]/30"
                }`}
              >
                {r >= 1000 ? `${r / 1000}km` : `${r}m`}
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Category Pills */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex flex-wrap gap-3 justify-center sm:justify-start">
          {CATEGORIES.map((category) => {
            const isActive = selectedCategory === category.id;
            return (
              <motion.button
                key={category.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => setSelectedCategory(category.id)}
                className={`px-6 py-2.5 rounded-full font-medium text-sm transition-all duration-300 ${
                  isActive
                    ? "bg-gradient-to-r from-[#D4AF37] to-yellow-500 text-black shadow-[0_0_20px_rgba(212,175,55,0.4)]"
                    : "bg-[#1a1a1a] border border-white/10 text-gray-300 hover:border-[#D4AF37] hover:text-[#D4AF37]"
                }`}
              >
                {category.label}
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4">
        {/* Location Error / Request */}
        {locationError && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-flex flex-col items-center gap-4 p-6 rounded-2xl bg-[#1a1a1a] border border-white/10">
              <MapPin className="w-12 h-12 text-[#D4AF37]/50" />
              <div>
                <h3 className="text-lg font-semibold mb-2">Aktifkan Lokasi</h3>
                <p className="text-gray-400 text-sm mb-4 max-w-xs">
                  {locationError === "User denied geolocation" 
                    ? "Mohon aktifkan lokasi untuk melihat venue terdekat"
                    : locationError
                  }
                </p>
                <button
                  onClick={requestLocation}
                  className="px-6 py-3 rounded-xl bg-[#D4AF37] text-black font-semibold hover:bg-[#B8962E] transition-colors"
                >
                  Aktifkan Lokasi
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {/* Loading State */}
        {loading && !locationError && (
          <VenueCardSkeletonGrid count={10} />
        )}

        {/* Error State */}
        {!loading && error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12"
          >
            <div className="inline-flex flex-col items-center gap-4 p-6 rounded-2xl bg-red-500/10 border border-red-500/20">
              <p className="text-red-400">{error}</p>
              <button
                onClick={fetchVenues}
                className="px-6 py-2 rounded-lg bg-red-500/20 text-red-400 hover:bg-red-500/30 transition-colors"
              >
                Coba Lagi
              </button>
            </div>
          </motion.div>
        )}

        {/* Empty State */}
        {!loading && !error && venues.length === 0 && !locationError && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20"
          >
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-[#1a1a1a] border border-gray-800 mb-6">
              <Sparkles className="h-10 w-10 text-gray-600" />
            </div>
            <h3 className="text-xl font-bold mb-2">Tidak ada venue ditemukan</h3>
            <p className="text-gray-500 mb-8">
              Coba perluas radius pencarian atau pilih kategori lain
            </p>
            <button
              onClick={() => setRadius(10000)}
              className="px-6 py-3 rounded-xl bg-[#D4AF37] text-black font-semibold"
            >
              Perluas ke 10km
            </button>
          </motion.div>
        )}

        {/* Venue Grid */}
        {!loading && !error && venues.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {venues.map((venue, index) => (
              <motion.div
                key={venue.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
              >
                <VenueCardStory
                  id={venue.id}
                  name={venue.name}
                  cloudinaryUrl={venue.coverImage}
                  category={venue.category}
                  distance={venue.distanceKm}
                  rating={venue.rating}
                  adsTier={venue.tier}
                  isLive={venue.isLive}
                />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </div>
  );
}
