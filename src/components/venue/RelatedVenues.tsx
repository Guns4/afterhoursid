/**
 * RelatedVenues Component
 * Internal linking for SEO - shows venues in the same area using PostGIS
 */

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { MapPin, Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface Venue {
  id: string;
  name: string;
  username: string;
  slug?: string;
  image: string | null;
  address: string | null;
  city?: string;
  jobTitle?: string | null; // This contains the city in current schema
  rating?: number;
  reviewCount?: number;
  subscriptionStatus?: string;
}

interface RelatedVenuesProps {
  currentVenueId: string;
  currentCity?: string;
  currentLocation?: {
    latitude: number;
    longitude: number;
  };
  limit?: number;
  className?: string;
}

export default function RelatedVenues({
  currentVenueId,
  currentCity,
  currentLocation,
  limit = 4,
  className,
}: RelatedVenuesProps) {
  const [venues, setVenues] = useState<Venue[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRelatedVenues() {
      try {
        // Build query params
        const params = new URLSearchParams({
          limit: String(limit),
          exclude: currentVenueId,
        });

        if (currentCity) {
          params.append("city", currentCity);
        }

        if (currentLocation) {
          params.append("lat", String(currentLocation.latitude));
          params.append("lng", String(currentLocation.longitude));
          params.append("radius", "10"); // 10km radius
        }

        const response = await fetch(`/api/venues/nearby?${params}`);

        if (!response.ok) {
          throw new Error("Failed to fetch related venues");
        }

        const data = await response.json();
        setVenues(data.venues || []);
      } catch (error) {
        console.error("Error fetching related venues:", error);
        setVenues([]);
      } finally {
        setLoading(false);
      }
    }

    fetchRelatedVenues();
  }, [currentVenueId, currentCity, currentLocation, limit]);

  if (loading) {
    return (
      <section className={cn("py-8", className)}>
        <h2 className="text-2xl font-bold mb-6 text-white">
          Venue Serupa di Area yang Sama
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: limit }).map((_, i) => (
            <div
              key={i}
              className="animate-pulse bg-zinc-800 rounded-xl aspect-[4/5]"
            />
          ))}
        </div>
      </section>
    );
  }

  if (venues.length === 0) {
    return null;
  }

  return (
    <section className={cn("py-8", className)}>
      <h2 className="text-2xl font-bold mb-6 text-white">
        Venue Lainnya di {currentCity || "Sekitar"}
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {venues.map((venue) => (
          <Link
            key={venue.id}
            href={`/${venue.username}`}
            className="group block"
          >
            <article className="bg-zinc-900/80 rounded-xl overflow-hidden border border-zinc-800/50 hover:border-amber-500/50 transition-all duration-300 hover:shadow-lg hover:shadow-amber-500/10">
              {/* Image */}
              <div className="relative aspect-[4/3] overflow-hidden">
                {venue.image ? (
                  <Image
                    src={venue.image}
                    alt={venue.name}
                    fill
                    className="object-cover group-hover:scale-105 transition-transform duration-500"
                    sizes="(max-width: 768px) 50vw, 25vw"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-amber-900/30 to-zinc-900" />
                )}

                {/* Platinum Badge */}
                {venue.subscriptionStatus === "PLATINUM" && (
                  <div className="absolute top-2 right-2">
                    <span className="bg-gradient-to-r from-amber-500 to-yellow-400 text-black text-xs font-bold px-2 py-1 rounded-full">
                      PLATINUM
                    </span>
                  </div>
                )}
              </div>

              {/* Content */}
              <div className="p-3">
                <h3 className="font-semibold text-white truncate group-hover:text-amber-400 transition-colors">
                  {venue.name}
                </h3>

                <div className="flex items-center gap-1 mt-1 text-zinc-400 text-sm">
                  <MapPin className="w-3 h-3" />
                  <span className="truncate">
                    {venue.jobTitle || venue.city || venue.address || "Indonesia"}
                  </span>
                </div>

                {/* Rating */}
                {venue.rating && venue.rating > 0 && (
                  <div className="flex items-center gap-1 mt-2">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span className="text-white font-medium">
                      {venue.rating.toFixed(1)}
                    </span>
                    {venue.reviewCount && (
                      <span className="text-zinc-500 text-sm">
                        ({venue.reviewCount})
                      </span>
                    )}
                  </div>
                )}
              </div>
            </article>
          </Link>
        ))}
      </div>
    </section>
  );
}
