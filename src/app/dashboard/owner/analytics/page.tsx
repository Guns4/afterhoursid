import { Suspense } from "react";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AnalyticsClient } from "./AnalyticsClient";

async function getAnalyticsData(userId: string) {
  // Get venues owned by this user
  const venues = await prisma.venue.findMany({
    where: { ownerId: userId },
    select: {
      id: true,
      name: true,
      averageRating: true,
      reviewCount: true,
    },
  });

  if (venues.length === 0) {
    return null;
  }

  const venueIds = venues.map((v: { id: string }) => v.id);

  // Get reviews for all venues
  const reviews = await prisma.venueReview.findMany({
    where: {
      venueId: { in: venueIds },
      isHidden: false,
    },
    select: {
      id: true,
      rating: true,
      createdAt: true,
      sentimentEmoji: true,
      comment: true,
      venueId: true,
      user: {
        select: {
          name: true,
          username: true,
          image: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 100,
  });

  // Get sentiment distribution
  const sentiment = {
    amazing: reviews.filter((r: { rating: number }) => r.rating === 5).length,
    great: reviews.filter((r: { rating: number }) => r.rating === 4).length,
    good: reviews.filter((r: { rating: number }) => r.rating === 3).length,
    okay: reviews.filter((r: { rating: number }) => r.rating === 2).length,
    poor: reviews.filter((r: { rating: number }) => r.rating === 1).length,
  };

  // Group by month for trend
  const monthlyData: Record<string, { total: number; count: number; sum: number }> = {};
  
  reviews.forEach((review: { rating: number; createdAt: Date }) => {
    const month = review.createdAt.toISOString().slice(0, 7); // YYYY-MM
    if (!monthlyData[month]) {
      monthlyData[month] = { total: 0, count: 0, sum: 0 };
    }
    monthlyData[month].count += 1;
    monthlyData[month].sum += review.rating;
  });

  const trendData = Object.entries(monthlyData)
    .map(([month, data]) => ({
      month,
      average: Math.round((data.sum / data.count) * 10) / 10,
      count: data.count,
    }))
    .sort((a, b) => a.month.localeCompare(b.month))
    .slice(-12); // Last 12 months

  // Get recent reviews with sentiment
  type ReviewType = {
    id: string;
    rating: number;
    createdAt: Date;
    sentimentEmoji: string | null;
    comment: string | null;
    venueId: string;
    user: {
      name: string | null;
      username: string | null;
      image: string | null;
    };
  };
  
  const recentReviews = reviews.slice(0, 20).map((r: ReviewType) => ({
    ...r,
    createdAt: r.createdAt.toISOString(),
  }));

  return {
    venues,
    sentiment,
    trendData,
    recentReviews,
    totalReviews: reviews.length,
  };
}

export default async function OwnerAnalyticsPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/api/auth/signin");
  }

  const userRole = (session.user as any).role;
  if (userRole !== "OWNER" && userRole !== "ADMIN") {
    redirect("/");
  }

  const analyticsData = await getAnalyticsData(session.user.id as string);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold text-white mb-2">
          Analytics & Insights
        </h1>
        <p className="text-gray-400 mb-8">
          Monitor your venue performance and customer sentiment
        </p>

        <Suspense fallback={<div className="text-white">Loading analytics...</div>}>
          <AnalyticsClient initialData={analyticsData} />
        </Suspense>
      </div>
    </div>
  );
}
