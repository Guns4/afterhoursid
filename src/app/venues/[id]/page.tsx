import { Metadata } from 'next';
import { notFound } from 'next/navigation';
import prisma from '@/lib/prisma';
import { getActivePromos } from '@/lib/promo-service';
import VenueDetailClient from './VenueDetailClient';

interface PageProps {
  params: Promise<{ id: string }>;
}

// Deep Data Fetching with Prisma include
async function getVenueWithDeepData(venueId: string) {
  const venue = await prisma.venue.findUnique({
    where: { id: venueId },
    include: {
      // Include owner data
      owner: {
        select: {
          id: true,
          name: true,
          username: true,
          image: true,
          email: true,
        },
      },
      // Include all reviews with user data
      reviews: {
        where: { isHidden: false },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              username: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 20,
      },
    },
  });

  return venue;
}

// Get active promos for this venue
async function getVenuePromos(venueId: string) {
  const allPromos = await getActivePromos();
  return allPromos.filter(p => p.venueId === venueId && p.isActive);
}

// Calculate average rating
function calculateAverageRating(reviews: { rating: number }[]) {
  if (reviews.length === 0) return 0;
  const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
  return sum / reviews.length;
}

// Generate Dynamic SEO Metadata
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  
  try {
    const venue = await prisma.venue.findUnique({
      where: { id },
      select: {
        name: true,
        description: true,
        coverImage: true,
        category: true,
      },
    });

    if (!venue) {
      return {
        title: 'Venue Not Found',
      };
    }

    const title = `${venue.name} | AfterNightID`;
    const description = venue.description 
      ? `${venue.description.slice(0, 160)}...`
      : `Discover ${venue.name}, a premier ${venue.category || 'venue'} on AfterNightID. Book your table now!`;

    return {
      title,
      description,
      openGraph: {
        title,
        description,
        images: venue.coverImage ? [venue.coverImage] : [],
        type: 'website',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: venue.coverImage ? [venue.coverImage] : [],
      },
    };
  } catch (error) {
    console.error('[Venue Detail] Error generating metadata:', error);
    return {
      title: 'Venue | AfterhoursID',
    };
  }
}

// Server Component
export default async function VenuePage({ params }: PageProps) {
  const { id } = await params;

  // Parallel data fetching for performance
  const [venue, promos] = await Promise.all([
    getVenueWithDeepData(id),
    getVenuePromos(id),
  ]);

  // Handle venue not found
  if (!venue) {
    notFound();
  }

  // Calculate derived data
  const averageRating = calculateAverageRating(venue.reviews);
  const reviewCount = venue.reviews.length;
  
  // Get price range (mock - in real app would be stored in DB)
  const priceRange = {
    min: 150000,
    max: 500000,
    currency: 'IDR',
  };

  // Get amenities from venue facilities
  const amenities = venue.facilities || [];

  return (
    <VenueDetailClient
      venue={venue}
      promos={promos}
      averageRating={averageRating}
      reviewCount={reviewCount}
      priceRange={priceRange}
      amenities={amenities}
    />
  );
}
