import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { generalRateLimit } from '@/lib/rateLimit';

/**
 * GET /api/venues/near-me
 * 
 * Finds nearby venues with Ads Tier & Live Streaming priority ranking
 * 
 * Query Parameters:
 * - lat: User's latitude (required for location-based search)
 * - lng: User's longitude (required for location-based search)
 * - radius: Search radius in meters (default: 5000)
 * - category: Optional category filter (e.g., "club", "bar", "lounge")
 * - limit: Max results (default: 20)
 */
export async function GET(request: NextRequest) {
  // Apply rate limiting
  const ip = request.headers.get('x-forwarded-for') || 'unknown';
  const rateLimitResult = await generalRateLimit.limit(ip);
  
  if (!rateLimitResult.success) {
    return NextResponse.json(
      { error: 'Too many requests. Please try again later.' },
      { status: 429 }
    );
  }

  try {
    const searchParams = request.nextUrl.searchParams;
    
    // Get required location parameters
    const latParam = searchParams.get('lat');
    const lngParam = searchParams.get('lng');
    const radius = parseFloat(searchParams.get('radius') || '5000'); // Default 5km
    const category = searchParams.get('category') || null;
    const limit = parseInt(searchParams.get('limit') || '20');

    // Check if user denied location - return popular venues fallback
    if (!latParam || !lngParam) {
      const venues = await getPopularVenuesFallback(limit, category);
      return NextResponse.json({
        venues,
        type: 'popular',
        message: 'Location not available. Showing popular venues.',
      });
    }

    const userLat = parseFloat(latParam);
    const userLng = parseFloat(lngParam);

    // Validate coordinates
    if (isNaN(userLat) || isNaN(userLng) || 
        userLat < -90 || userLat > 90 || 
        userLng < -180 || userLng > 180) {
      return NextResponse.json(
        { error: 'Invalid coordinates provided' },
        { status: 400 }
      );
    }

    // Validate radius (max 50km)
    const maxRadius = Math.min(radius, 50000);

    // Get nearby venues with Ads Tier ranking
    const venues = await getNearbyVenuesWithRanking(
      userLat,
      userLng,
      maxRadius,
      category,
      limit
    );

    return NextResponse.json({
      venues,
      type: 'nearby',
      userLocation: { lat: userLat, lng: userLng },
      radius: maxRadius,
    });
  } catch (error) {
    console.error('[NearMe API] Error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch venues' },
      { status: 500 }
    );
  }
}

/**
 * Get nearby venues with Ads Tier & Live priority ranking
 * 
 * Ranking Logic:
 * 1. PLATINUM tier - appears at top even if slightly further (10km bias)
 * 2. Live streaming venues (isLive: true)
 * 3. Nearest distance
 */
async function getNearbyVenuesWithRanking(
  userLat: number,
  userLng: number,
  radiusMeters: number,
  category: string | null,
  limit: number
) {
  // Build dynamic query with PostGIS
  const query = `
    WITH venue_base AS (
      SELECT 
        v.id,
        v.name,
        v.category,
        v.address,
        v."coverImage",
        v."openingTime",
        v."closingTime",
        v.tier,
        v."isVerified",
        v.latitude,
        v.longitude,
        
        -- Calculate distance in kilometers
        ST_DistanceSphere(
          ST_MakePoint(v.longitude, v.latitude),
          ST_MakePoint($1, $2)
        ) / 1000.0 as "distanceKm",
        
        -- Get average rating
        COALESCE((
          SELECT AVG(vr.rating)::numeric(3,1)
          FROM "VenueReview" vr
          WHERE vr."venueId" = v.id AND vr."isHidden" = false
        ), 0) as rating,
        
        -- Get review count
        COALESCE((
          SELECT COUNT(*)
          FROM "VenueReview" vr
          WHERE vr."venueId" = v.id AND vr."isHidden" = false
        ), 0) as "reviewCount",
        
        -- Check for active live sessions (join with Post table for live streaming)
        COALESCE((
          SELECT EXISTS(
            SELECT 1 FROM "Post" p
            WHERE p."userId" = v."ownerId" 
              AND p."isLive" = true 
              AND p."isDeleted" = false
          )
        ), false) as "isLive"
        
      FROM "Venue" v
      WHERE v."isActive" = true
        AND v.latitude IS NOT NULL 
        AND v.longitude IS NOT NULL
        
        -- Filter by category if provided
        ${category ? `AND v.category = $5` : ''}
        
        -- Spatial filter: venues within radius OR platinum venues within extended 10km bias
        AND (
          ST_DistanceSphere(
            ST_MakePoint(v.longitude, v.latitude),
            ST_MakePoint($1, $2)
          ) <= $3
          OR (v.tier = 'platinum' AND ST_DistanceSphere(
            ST_MakePoint(v.longitude, v.latitude),
            ST_MakePoint($1, $2)
          ) <= 10000)  -- 10km bias for platinum
        )
    )
    SELECT * FROM venue_base
    ORDER BY 
      -- Priority 1: PLATINUM tier first (regardless of distance within 10km)
      CASE WHEN tier = 'platinum' THEN 0 
           WHEN tier = 'gold' THEN 1 
           WHEN tier = 'silver' THEN 2 
           ELSE 3 END,
      -- Priority 2: Live venues second
      CASE WHEN "isLive" = true THEN 0 ELSE 1 END,
      -- Priority 3: Distance (ascending)
      "distanceKm" ASC
    LIMIT $4;
  `;

  const params: any[] = [
    userLng,           // $1
    userLat,           // $2
    radiusMeters,      // $3
    limit,             // $4
  ];
  
  if (category) {
    params.push(category); // $5
  }

  const venues = await (prisma as any).$queryRawUnsafe(query, ...params);

  // Format the response
  return (venues as any[]).map(venue => ({
    id: venue.id,
    name: venue.name,
    category: venue.category,
    address: venue.address,
    coverImage: venue.coverImage,
    openingTime: venue.openingTime,
    closingTime: venue.closingTime,
    tier: venue.tier,
    isVerified: venue.isVerified,
    distanceKm: Math.round(venue.distanceKm * 10) / 10, // Round to 1 decimal
    rating: parseFloat(venue.rating) || 0,
    reviewCount: Number(venue.reviewCount),
    isLive: venue.isLive,
  }));
}

/**
 * Get popular venues as fallback when location is denied
 * Sorted by tier (platinum first), then rating
 */
async function getPopularVenuesFallback(limit: number, category: string | null) {
  const where: any = {
    isActive: true,
  };
  
  if (category) {
    where.category = category;
  }

  const venues = await prisma.venue.findMany({
    where,
    select: {
      id: true,
      name: true,
      category: true,
      address: true,
      coverImage: true,
      openingTime: true,
      closingTime: true,
      tier: true,
      isVerified: true,
      latitude: true,
      longitude: true,
    },
    orderBy: [
      { tier: 'desc' },  // platinum first
      { isVerified: 'desc' },
    ],
    take: limit,
  });

  // Get ratings for each venue
  const venuesWithRating = await Promise.all(
    venues.map(async (venue: any) => {
      const reviews = await prisma.venueReview.aggregate({
        where: { venueId: venue.id, isHidden: false },
        _avg: { rating: true },
        _count: true,
      });
      
      // Check if venue has active live session
      const post = await prisma.post.findFirst({
        where: {
          userId: venue.ownerId,
          isLive: true,
          isDeleted: false,
        },
        select: { id: true }
      });

      return {
        ...venue,
        distanceKm: -1, // Unknown
        rating: reviews._avg.rating ? Math.round(reviews._avg.rating * 10) / 10 : 0,
        reviewCount: reviews._count,
        isLive: !!post,
      };
    })
  );

  return venuesWithRating;
}
