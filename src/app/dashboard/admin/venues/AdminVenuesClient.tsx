"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Store,
  CheckCircle,
  XCircle,
  Crown,
  Shield,
  MoreHorizontal,
  Search,
  Filter,
  MapPin,
  Users,
  Star,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Owner {
  id: string;
  name: string | null;
  email: string | null;
  username: string | null;
}

interface Venue {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  category: string | null;
  tier: string;
  isVerified: boolean;
  isActive: boolean;
  createdAt: Date;
  owner: Owner | null;
  _count: {
    reviews: number;
  };
}

interface AdminVenuesClientProps {
  venues: Venue[];
}

// Tier colors
const tierColors = {
  free: { bg: "bg-gray-500/10", border: "border-gray-500/30", text: "text-gray-400", label: "Free" },
  silver: { bg: "bg-silver-500/10", border: "border-silver-500/30", text: "text-silver-400", label: "Silver" },
  gold: { bg: "bg-metallic-gold/10", border: "border-metallic-gold/30", text: "text-metallic-gold", label: "Gold" },
  platinum: { bg: "bg-purple-500/10", border: "border-purple-500/30", text: "text-purple-400", label: "Platinum" },
};

export default function AdminVenuesClient({ venues }: AdminVenuesClientProps) {
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "tier">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedVenue, setSelectedVenue] = useState<Venue | null>(null);
  const [venuesList, setVenuesList] = useState(venues);

  // Filter venues
  const filteredVenues = venuesList.filter((venue) => {
    const matchesSearch = venue.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      venue.owner?.name?.toLowerCase().includes(searchQuery.toLowerCase());

    if (filter === "all") return matchesSearch;
    if (filter === "pending") return matchesSearch && !venue.isVerified;
    if (filter === "approved") return matchesSearch && venue.isVerified;
    if (filter === "tier") return matchesSearch && venue.tier !== "free";
    return matchesSearch;
  });

  // Handle approve venue
  const handleApprove = async (venueId: string) => {
    try {
      await fetch(`/api/admin/venues/${venueId}/approve`, {
        method: "POST",
      });
      setVenuesList((prev) =>
        prev.map((v) => (v.id === venueId ? { ...v, isVerified: true } : v))
      );
    } catch (error) {
      console.error("Error approving venue:", error);
    }
  };

  // Handle tier change
  const handleTierChange = async (venueId: string, newTier: string) => {
    try {
      await fetch(`/api/admin/venues/${venueId}/tier`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tier: newTier }),
      });
      setVenuesList((prev) =>
        prev.map((v) => (v.id === venueId ? { ...v, tier: newTier } : v))
      );
      setSelectedVenue(null);
    } catch (error) {
      console.error("Error changing tier:", error);
    }
  };

  // Handle reject venue
  const handleReject = async (venueId: string) => {
    try {
      await fetch(`/api/admin/venues/${venueId}/reject`, {
        method: "POST",
      });
      setVenuesList((prev) => prev.filter((v) => v.id !== venueId));
    } catch (error) {
      console.error("Error rejecting venue:", error);
    }
  };

  return (
    <div className="min-h-screen bg-deep-black text-soft-white p-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Venue Management</h1>
        <p className="text-gray-400">Approve new venues and manage tier upgrades</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-obsidian rounded-xl p-4 border border-gray-800">
          <p className="text-gray-400 text-sm">Total Venues</p>
          <p className="text-2xl font-bold text-soft-white">{venuesList.length}</p>
        </div>
        <div className="bg-obsidian rounded-xl p-4 border border-gray-800">
          <p className="text-gray-400 text-sm">Pending Approval</p>
          <p className="text-2xl font-bold text-yellow-400">
            {venuesList.filter((v) => !v.isVerified).length}
          </p>
        </div>
        <div className="bg-obsidian rounded-xl p-4 border border-gray-800">
          <p className="text-gray-400 text-sm">Platinum Venues</p>
          <p className="text-2xl font-bold text-purple-400">
            {venuesList.filter((v) => v.tier === "platinum").length}
          </p>
        </div>
        <div className="bg-obsidian rounded-xl p-4 border border-gray-800">
          <p className="text-gray-400 text-sm">Gold Venues</p>
          <p className="text-2xl font-bold text-metallic-gold">
            {venuesList.filter((v) => v.tier === "gold").length}
          </p>
        </div>
      </div>

      {/* Search & Filter */}
      <div className="flex flex-col md:flex-row gap-4 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-500" />
          <input
            type="text"
            placeholder="Search venues or owners..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-obsidian border border-gray-700 rounded-xl text-soft-white placeholder-gray-500 focus:border-metallic-gold focus:outline-none"
          />
        </div>
        <div className="flex gap-2">
          {(["all", "pending", "approved", "tier"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-xl font-medium text-sm transition-all",
                filter === f
                  ? "bg-metallic-gold text-deep-black"
                  : "bg-obsidian border border-gray-700 text-gray-400 hover:border-metallic-gold"
              )}
            >
              {f === "all" ? "All" : f === "pending" ? "Pending" : f === "approved" ? "Approved" : "Premium"}
            </button>
          ))}
        </div>
      </div>

      {/* Venue List */}
      <div className="space-y-4">
        {filteredVenues.map((venue, idx) => {
          const tier = tierColors[venue.tier as keyof typeof tierColors] || tierColors.free;

          return (
            <motion.div
              key={venue.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="bg-obsidian rounded-2xl p-6 border border-gray-800 hover:border-gray-700 transition-all"
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                {/* Venue Info */}
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-gray-800 rounded-xl overflow-hidden flex-shrink-0">
                    {venue.description ? (
                      <div className="w-full h-full bg-gradient-to-br from-metallic-gold/20 to-purple-600/20" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Store className="h-8 w-8 text-gray-600" />
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="font-bold text-lg text-soft-white">{venue.name}</h3>
                      {venue.isVerified ? (
                        <CheckCircle className="h-4 w-4 text-green-500" />
                      ) : (
                        <XCircle className="h-4 w-4 text-yellow-500" />
                      )}
                    </div>
                    {venue.address && (
                      <p className="text-gray-400 text-sm flex items-center gap-1 mb-2">
                        <MapPin className="h-3 w-3" />
                        {venue.address}
                      </p>
                    )}
                    <div className="flex items-center gap-4 text-sm">
                      {venue.category && (
                        <span className="text-gray-500">{venue.category}</span>
                      )}
                      {venue.owner && (
                        <span className="text-gray-500">
                          Owner: {venue.owner.name || venue.owner.username}
                        </span>
                      )}
                      <span className="text-gray-500 flex items-center gap-1">
                        <Star className="h-3 w-3" />
                        {venue._count.reviews} reviews
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tier & Actions */}
                <div className="flex items-center gap-3">
                  <span className={cn(
                    "px-3 py-1.5 rounded-full text-xs font-bold border",
                    tier.bg, tier.border, tier.text
                  )}>
                    {tier.label === "Free" && <Crown className="h-3 w-3 inline mr-1" />}
                    {tier.label}
                  </span>

                  {!venue.isVerified ? (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleApprove(venue.id)}
                        className="px-4 py-2 bg-green-500/20 text-green-400 rounded-lg text-sm font-medium hover:bg-green-500/30 transition-colors"
                      >
                        Approve
                      </button>
                      <button
                        onClick={() => handleReject(venue.id)}
                        className="px-4 py-2 bg-red-500/20 text-red-400 rounded-lg text-sm font-medium hover:bg-red-500/30 transition-colors"
                      >
                        Reject
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setSelectedVenue(venue)}
                      className="p-2 text-gray-400 hover:text-metallic-gold transition-colors"
                    >
                      <MoreHorizontal className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Tier Change Modal */}
      <AnimatePresence>
        {selectedVenue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedVenue(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-obsidian rounded-2xl p-6 border border-gray-700 m-4 w-full max-w-md"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-soft-white mb-4">
                Change Tier - {selectedVenue.name}
              </h3>
              <div className="space-y-3">
                {Object.entries(tierColors).map(([tier, colors]) => (
                  <button
                    key={tier}
                    onClick={() => handleTierChange(selectedVenue.id, tier)}
                    className={cn(
                      "w-full p-4 rounded-xl border-2 text-left transition-all flex items-center justify-between",
                      selectedVenue.tier === tier
                        ? "border-metallic-gold bg-metallic-gold/10"
                        : "border-gray-700 hover:border-gray-600",
                      colors.bg
                    )}
                  >
                    <div className="flex items-center gap-3">
                      <Crown className={cn("h-5 w-5", colors.text)} />
                      <span className={cn("font-bold capitalize", colors.text)}>
                        {colors.label}
                      </span>
                    </div>
                    {selectedVenue.tier === tier && (
                      <CheckCircle className="h-5 w-5 text-metallic-gold" />
                    )}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setSelectedVenue(null)}
                className="w-full mt-4 py-3 text-gray-400 hover:text-soft-white transition-colors"
              >
                Cancel
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
