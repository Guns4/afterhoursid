import prisma from "@/lib/prisma";

/**
 * Rating Aggregator Service
 * Recalculates venue average rating when reviews are approved
 */

export async function aggregateVenueRating(venueId: string): Promise<void> {
  // Get all approved reviews for this venue
  const reviews = await prisma.venueReview.findMany({
    where: {
      venueId,
      isHidden: false,
    },
    select: {
      rating: true,
    },
  });

  // Calculate new average
  const totalRating = reviews.reduce((sum: number, review: { rating: number }) => sum + review.rating, 0);
  const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;
  const reviewCount = reviews.length;

  // Update venue with denormalized rating
  await prisma.venue.update({
    where: { id: venueId },
    data: {
      averageRating: Math.round(averageRating * 10) / 10, // Round to 1 decimal
      reviewCount,
    },
  });

  console.log(`[RatingAggregator] Updated venue ${venueId}: avg=${averageRating.toFixed(1)}, count=${reviewCount}`);
}

/**
 * Trigger rating aggregation when a review is approved
 */
export async function onReviewApproved(reviewId: string): Promise<void> {
  const review = await prisma.venueReview.findUnique({
    where: { id: reviewId },
    select: { venueId: true },
  });

  if (review) {
    await aggregateVenueRating(review.venueId);
  }
}

/**
 * Trigger rating aggregation when a review is deleted/hidden
 */
export async function onReviewDeleted(reviewId: string): Promise<void> {
  const review = await prisma.venueReview.findUnique({
    where: { id: reviewId },
    select: { venueId: true },
  });

  if (review) {
    await aggregateVenueRating(review.venueId);
  }
}

/**
 * Get sentiment analysis data for a venue
 */
export async function getVenueSentimentData(venueId: string, days: number = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const reviews = await prisma.venueReview.findMany({
    where: {
      venueId,
      isHidden: false,
      createdAt: {
        gte: startDate,
      },
    },
    select: {
      rating: true,
      createdAt: true,
    },
    orderBy: {
      createdAt: "asc",
    },
  });

  // Group by day
  const dailyRatings: Record<string, { total: number; count: number }> = {};
  
  reviews.forEach((review: { rating: number; createdAt: Date }) => {
    const day = review.createdAt.toISOString().split("T")[0];
    if (!dailyRatings[day]) {
      dailyRatings[day] = { total: 0, count: 0 };
    }
    dailyRatings[day].total += review.rating;
    dailyRatings[day].count += 1;
  });

  // Convert to array format for charts
  const chartData = Object.entries(dailyRatings).map(([day, data]) => ({
    day,
    average: Math.round((data.total / data.count) * 10) / 10,
    count: data.count,
  }));

  // Calculate sentiment distribution
  const sentiment = {
    amazing: reviews.filter((r: { rating: number }) => r.rating === 5).length,
    great: reviews.filter((r: { rating: number }) => r.rating === 4).length,
    good: reviews.filter((r: { rating: number }) => r.rating === 3).length,
    okay: reviews.filter((r: { rating: number }) => r.rating === 2).length,
    poor: reviews.filter((r: { rating: number }) => r.rating === 1).length,
  };

  return {
    chartData,
    sentiment,
    totalReviews: reviews.length,
  };
}
