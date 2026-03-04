'use server';

/**
 * Geospatial Server Actions for AfterNightID
 * Uses PostGIS ST_DistanceSphere for accurate distance calculation
 * 
 * Requires PostGIS extension enabled on PostgreSQL database
 */

import prisma from '@/lib/prisma';
import { redis, REDIS_KEYS } from '@/lib/redis';
import { cache } from 'react';

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface NearbyVenueResult {
  id: string;
  name: string;
  description: string | null;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  coverImage: string | null;
  phone: string | null;
  whatsapp: string | null;
  openingTime: string | null;
  closingTime: string | null;
  isVerified: boolean;
  isActive: boolean;
  tier: "free" | "silver" | "gold" | "platinum";
  distanceKm: number;
  rating?: number;
  reviewCount?: number;
  isLiveNow?: boolean;
  category?: string;
  facilities?: string[];
}

// Advanced filter options
export interface VenueFilters {
  categories?: string[];
  facilities?: string[];
  minRating?: number;
  tier?: ("free" | "silver" | "gold" | "platinum")[];
  isVerified?: boolean;
  isLiveNow?: boolean;
}

/**
 * Get nearby venues using PostGIS ST_DistanceSphere with advanced filtering
 * This is a Server Action that can be called from client components
 * 
 * @param userLat - User's latitude
 * @param userLng - User's longitude
 * @param radiusKm - Search radius in kilometers (default: 10)
 * @param limit - Maximum results to return (default: 20)
 * @param filters - Advanced filters (categories, facilities, rating, tier)
 */
export async function getNearbyVenues(
  userLat: number,
  userLng: number,
  radiusKm: number = 10,
  limit: number = 20,
  filters?: VenueFilters
): Promise<NearbyVenueResult[]> {
  // Validate coordinates
  if (userLat < -90 || userLat > 90 || userLng < -180 || userLng > 180) {
    throw new Error('Invalid coordinates provided');
  }

  const isVerifiedOnly = filters?.isVerified ?? false;
  
  // Build cache key including filters
  const filterKey = filters ? JSON.stringify(filters) : '';
  const cacheKey = `${REDIS_KEYS.VENUE_NEARBY}${userLat.toFixed(2)}:${userLng.toFixed(2)}:${radiusKm}:${limit}:${isVerifiedOnly}:${filterKey}`;
  
  if (redis) {
    const cached = await redis.get<NearbyVenueResult[]>(cacheKey);
    if (cached) {
      console.log('[Geo] Returning cached results');
      return cached;
    }
  }

  try {
    // Build the query based on parameters
    let query = `
      SELECT 
        v.id,
        v.name,
        v.description,
        v.address,
        v.latitude,
        v.longitude,
        v."coverImage",
        v.phone,
        v.whatsapp,
        v."openingTime",
        v."closingTime",
        v."isVerified",
        v."isActive",
        v.tier,
        v.category,
        v.facilities,
        ST_DistanceSphere(
          ST_MakePoint(v.longitude, v.latitude),
          ST_MakePoint($1, $2)
        ) / 1000.0 as "distanceKm",
        COALESCE((
          SELECT AVG(vr.rating)::numeric(10,1)
          FROM "VenueReview" vr
          WHERE vr."venueId" = v.id AND vr."isHidden" = false
        ), 0) as rating,
        COALESCE((
          SELECT COUNT(*)
          FROM "VenueReview" vr
          WHERE vr."venueId" = v.id AND vr."isHidden" = false
        ), 0) as "reviewCount",
        COALESCE((
          SELECT EXISTS(
            SELECT 1 FROM "LiveStream" ls 
            WHERE ls."venueId" = v.id AND ls."isActive" = true
          )
        ), false) as "isLiveNow"
      FROM "Venue" v
      WHERE v."isActive" = true
        AND v.latitude IS NOT NULL 
        AND v.longitude IS NOT NULL
        AND ST_DistanceSphere(
          ST_MakePoint(v.longitude, v.latitude),
          ST_MakePoint($1, $2)
        ) <= $3
    `;

    const params: any[] = [userLng, userLat, radiusKm * 1000];
    let paramIndex = 4;

    // Add verified filter if requested
    if (isVerifiedOnly) {
      query += ` AND v."isVerified" = true`;
    }

    // Add category filter
    if (filters?.categories && filters.categories.length > 0) {
      query += ` AND v.category = ANY($${paramIndex}::text[])`;
      params.push(filters.categories);
      paramIndex++;
    }

    // Add tier filter
    if (filters?.tier && filters.tier.length > 0) {
      query += ` AND v.tier = ANY($${paramIndex}::text[])`;
      params.push(filters.tier);
      paramIndex++;
    }

    // Add minimum rating filter (subquery)
    if (filters?.minRating && filters.minRating > 0) {
      query += ` AND COALESCE((
        SELECT AVG(vr.rating)
        FROM "VenueReview" vr
        WHERE vr."venueId" = v.id AND vr."isHidden" = false
      ), 0) >= $${paramIndex}`;
      params.push(filters.minRating);
      paramIndex++;
    }

    query += `
      ORDER BY 
        "distanceKm" ASC,
        "isLiveNow" DESC,
        rating DESC,
        v."isVerified" DESC
      LIMIT $${paramIndex};
    `;
    params.push(limit);

    // Execute with parameters
    const venues = await (prisma as any).$queryRawUnsafe(
      query,
      ...params
    ) as NearbyVenueResult[];

    // Cache results for 5 minutes
    if (redis && venues.length > 0) {
      await redis.set(cacheKey, venues, { ex: 300 });
    }

    return venues;
  } catch (error) {
    console.error('[Geo] PostGIS query failed:', error);
    
    // Fallback to simple query if PostGIS not available
    console.log('[Geo] Falling back to basic query');
    return getNearbyVenuesFallback(userLat, userLng, radiusKm, limit, isVerifiedOnly, filters);
  }
}

/**
 * Get popular venues as fallback when location is denied/unavailable
 * Returns venues sorted by rating and verification status
 */
export async function getPopularVenues(
  limit: number = 20,
  filters?: VenueFilters
): Promise<NearbyVenueResult[]> {
  console.log('[Geo] Using popular venues fallback (location denied/unavailable)');
  
  const where: any = {
    isActive: true,
  };
  
  if (filters?.isVerified) {
    where.isVerified = true;
  }
  
  if (filters?.categories && filters.categories.length > 0) {
    where.category = { in: filters.categories };
  }
  
  if (filters?.tier && filters.tier.length > 0) {
    where.tier = { in: filters.tier };
  }

  const venues = await prisma.venue.findMany({
    where,
    select: {
      id: true,
      name: true,
      description: true,
      address: true,
      latitude: true,
      longitude: true,
      coverImage: true,
      phone: true,
      whatsapp: true,
      openingTime: true,
      closingTime: true,
      isVerified: true,
      isActive: true,
      tier: true,
      category: true,
      facilities: true,
    },
    orderBy: [
      { isVerified: 'desc' },
    ],
    take: limit,
  });

  // Add dummy distance for display
  const venuesWithDistance: NearbyVenueResult[] = venues.map((v: any) => ({
    ...v,
    distanceKm: -1, // Indicates distance unknown
  }));

  return venuesWithDistance;
}

/**
 * Fallback function using Haversine formula in JavaScript
 * Used when PostGIS is not available
 */
async function getNearbyVenuesFallback(
  userLat: number,
  userLng: number,
  radiusKm: number,
  limit: number,
  isVerifiedOnly: boolean,
  filters?: VenueFilters
): Promise<NearbyVenueResult[]> {
  const where: any = {
    isActive: true,
    latitude: { not: null },
    longitude: { not: null },
  };
  
  if (isVerifiedOnly) {
    where.isVerified = true;
  }
  
  if (filters?.categories && filters.categories.length > 0) {
    where.category = { in: filters.categories };
  }
  
  if (filters?.tier && filters.tier.length > 0) {
    where.tier = { in: filters.tier };
  }

  const venues = await prisma.venue.findMany({
    where,
    select: {
      id: true,
      name: true,
      description: true,
      address: true,
      latitude: true,
      longitude: true,
      coverImage: true,
      phone: true,
      whatsapp: true,
      openingTime: true,
      closingTime: true,
      isVerified: true,
      isActive: true,
      tier: true,
      category: true,
      facilities: true,
    },
    take: 100,
  });

  // Calculate distance using Haversine
  const venuesWithDistance: NearbyVenueResult[] = venues
    .map((v: any) => {
      if (!v.latitude || !v.longitude) return null;
      
      const distance = haversineDistance(
        userLat,
        userLng,
        v.latitude,
        v.longitude
      );
      
      return { ...v, distanceKm: distance };
    })
    .filter((v: any): v is NearbyVenueResult => v !== null && v.distanceKm <= radiusKm)
    .sort((a: NearbyVenueResult, b: NearbyVenueResult) => a.distanceKm - b.distanceKm)
    .slice(0, limit);

  return venuesWithDistance;
}

/**
 * Haversine formula to calculate distance between two points
 */
function haversineDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

/**
 * Get single venue with distance from user
 */
export async function getVenueWithDistance(
  venueId: string,
  userLat?: number,
  userLng?: number
): Promise<NearbyVenueResult | null> {
  const venue = await prisma.venue.findUnique({
    where: { id: venueId },
    include: {
      reviews: {
        where: { isHidden: false },
        select: { rating: true },
      },
    },
  });

  if (!venue) return null;

  let distanceKm = 0;
  if (userLat && userLng && venue.latitude && venue.longitude) {
    distanceKm = haversineDistance(userLat, userLng, venue.latitude, venue.longitude);
  }

  const avgRating = venue.reviews.length > 0
    ? venue.reviews.reduce((sum: number, r: any) => sum + r.rating, 0) / venue.reviews.length
    : 0;

  return {
    id: venue.id,
    name: venue.name,
    description: venue.description,
    address: venue.address,
    latitude: venue.latitude,
    longitude: venue.longitude,
    coverImage: venue.coverImage,
    phone: venue.phone,
    whatsapp: venue.whatsapp,
    openingTime: venue.openingTime,
    closingTime: venue.closingTime,
    isVerified: venue.isVerified,
    isActive: venue.isActive,
    tier: venue.tier as "free" | "silver" | "gold" | "platinum",
    distanceKm: Math.round(distanceKm * 100) / 100,
    rating: Math.round(avgRating * 10) / 10,
    reviewCount: venue.reviews.length,
  };
}

/**
 * Search venues by name (with distance if coordinates provided)
 */
export async function searchVenues(
  query: string,
  userLat?: number,
  userLng?: number,
  limit: number = 20
): Promise<NearbyVenueResult[]> {
  const venues = await prisma.venue.findMany({
    where: {
      isActive: true,
      name: {
        contains: query,
        mode: 'insensitive',
      },
    },
    take: limit,
    orderBy: { createdAt: 'desc' },
  });

  if (!userLat || !userLng) {
    return venues.map((v: any) => ({
      ...v,
      distanceKm: 0,
    }));
  }

  return venues.map((v: any) => {
    let distanceKm = 0;
    if (v.latitude && v.longitude) {
      distanceKm = haversineDistance(userLat, userLng, v.latitude, v.longitude);
    }
    return { ...v, distanceKm: Math.round(distanceKm * 100) / 100 };
  });
}
