import { NextRequest, NextResponse } from 'next/server';
import { getNearbyVenues, getPopularVenues, VenueFilters } from '@/lib/actions/geo-actions';
import { generalRateLimit } from '@/lib/rateLimit';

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
    
    // Get location parameters
    const lat = searchParams.get('lat');
    const lng = searchParams.get('lng');
    const radius = parseFloat(searchParams.get('radius') || '10');
    const limit = parseInt(searchParams.get('limit') || '20');
    
    // Get filter parameters
    const categories = searchParams.get('categories')?.split(',').filter(Boolean);
    const facilities = searchParams.get('facilities')?.split(',').filter(Boolean);
    const minRating = parseFloat(searchParams.get('minRating') || '0');
    const tier = searchParams.get('tier')?.split(',').filter(Boolean) as ("free" | "silver" | "gold" | "platinum")[];
    const isVerified = searchParams.get('isVerified') === 'true';
    
    const filters: VenueFilters = {
      categories,
      facilities,
      minRating: minRating > 0 ? minRating : undefined,
      tier,
      isVerified,
    };

    // Check if user denied location - use popular venues fallback
    if (!lat || !lng) {
      const venues = await getPopularVenues(limit, filters);
      return NextResponse.json({
        venues,
        type: 'popular',
        message: 'Location not available. Showing popular venues.',
      });
    }

    const userLat = parseFloat(lat);
    const userLng = parseFloat(lng);

    // Validate coordinates
    if (isNaN(userLat) || isNaN(userLng)) {
      return NextResponse.json(
        { error: 'Invalid coordinates provided' },
        { status: 400 }
      );
    }

    // Get nearby venues
    const venues = await getNearbyVenues(
      userLat,
      userLng,
      radius,
      limit,
      filters
    );

    return NextResponse.json({
      venues,
      type: 'nearby',
      userLocation: { lat: userLat, lng: userLng },
      filters,
    });
  } catch (error) {
    console.error('[API] Error fetching nearby venues:', error);
    return NextResponse.json(
      { error: 'Failed to fetch venues' },
      { status: 500 }
    );
  }
}
