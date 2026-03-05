import prisma from "@/lib/prisma";

/**
 * Analytics Aggregator
 * Nightly job to aggregate analytics data for performance
 */

export async function runNightlyAggregation(): Promise<void> {
  console.log("[AnalyticsAggregator] Starting nightly aggregation...");
  
  const now = new Date();
  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  
  const dayStart = new Date(yesterday.setHours(0, 0, 0, 0));
  const dayEnd = new Date(yesterday.setHours(23, 59, 59, 999));

  // Get all venues
  const venues = await prisma.venue.findMany({
    select: { id: true, ownerId: true },
  });

  for (const venue of venues) {
    await aggregateVenueDailyStats(venue.id, dayStart, dayEnd);
  }

  // Also aggregate global stats
  await aggregateGlobalDailyStats(dayStart, dayEnd);

  console.log("[AnalyticsAggregator] Nightly aggregation completed");
}

async function aggregateVenueDailyStats(
  venueId: string,
  dayStart: Date,
  dayEnd: Date
): Promise<void> {
  // Revenue metrics
  const transactionStats = await prisma.transaction.aggregate({
    where: {
      venueId,
      createdAt: {
        gte: dayStart,
        lte: dayEnd,
      },
    },
    _sum: {
      amount: true,
    },
    _count: true,
  });

  const settledTransactions = await prisma.transaction.findMany({
    where: {
      venueId,
      status: { in: ["SETTLEMENT", "CAPTURE", "CHECKED_IN"] },
      createdAt: { gte: dayStart, lte: dayEnd },
    },
    select: { amount: true },
  });

  const settledAmount = settledTransactions.reduce((sum: number, t: { amount: number }) => sum + t.amount, 0);

  // Promo metrics
  const promoStats = await prisma.promo.aggregate({
    where: {
      venueId,
      createdAt: {
        gte: dayStart,
        lte: dayEnd,
      },
    },
    _sum: {
      impressionCount: true,
      clickCount: true,
    },
    _count: true,
  });

  // Live stream metrics - count all live sessions created in the time period
  // Note: Post model doesn't have venueId, so we count all sessions in date range
  const liveSessions = await prisma.liveSession.count({
    where: {
      createdAt: { gte: dayStart, lte: dayEnd },
    },
  });

  // Upsert daily summary
  await prisma.analyticsSummary.upsert({
    where: {
      period_venueId_dateStart: {
        period: "DAILY",
        venueId,
        dateStart: dayStart,
      },
    },
    create: {
      period: "DAILY",
      venueId,
      dateStart: dayStart,
      dateEnd: dayEnd,
      totalGMV: settledAmount,
      totalBookings: transactionStats._count || 0,
      settledAmount,
      totalViews: 0,
      uniqueVisitors: 0,
      liveSessions,
      promoImpressions: promoStats._sum.impressionCount || 0,
      promoClicks: promoStats._sum.clickCount || 0,
    },
    update: {
      totalGMV: settledAmount,
      totalBookings: transactionStats._count || 0,
      settledAmount,
      liveSessions,
      promoImpressions: promoStats._sum.impressionCount || 0,
      promoClicks: promoStats._sum.clickCount || 0,
    },
  });
}

async function aggregateGlobalDailyStats(
  dayStart: Date,
  dayEnd: Date
): Promise<void> {
  // Global revenue metrics
  const transactionStats = await prisma.transaction.aggregate({
    where: {
      createdAt: { gte: dayStart, lte: dayEnd },
    },
    _sum: { amount: true },
    _count: true,
  });

  const settledTransactions = await prisma.transaction.findMany({
    where: {
      status: { in: ["SETTLEMENT", "CAPTURE", "CHECKED_IN"] },
      createdAt: { gte: dayStart, lte: dayEnd },
    },
    select: { amount: true },
  });

  const settledAmount = settledTransactions.reduce((sum: number, t: { amount: number }) => sum + t.amount, 0);

  // Global promo metrics
  const promoStats = await prisma.promo.aggregate({
    where: {
      createdAt: { gte: dayStart, lte: dayEnd },
    },
    _sum: {
      impressionCount: true,
      clickCount: true,
    },
  });

  // Upsert global daily summary
  await prisma.analyticsSummary.upsert({
    where: {
      period_venueId_dateStart: {
        period: "DAILY",
        venueId: null as unknown as string,
        dateStart: dayStart,
      },
    },
    create: {
      period: "DAILY",
      venueId: null,
      dateStart: dayStart,
      dateEnd: dayEnd,
      totalGMV: settledAmount,
      totalBookings: transactionStats._count || 0,
      settledAmount,
      promoImpressions: promoStats._sum.impressionCount || 0,
      promoClicks: promoStats._sum.clickCount || 0,
    },
    update: {
      totalGMV: settledAmount,
      totalBookings: transactionStats._count || 0,
      settledAmount,
      promoImpressions: promoStats._sum.impressionCount || 0,
      promoClicks: promoStats._sum.clickCount || 0,
    },
  });
}

/**
 * Log an analytics event
 */
export async function logAnalyticsEvent(params: {
  eventType: string;
  userId?: string;
  sessionId?: string;
  venueId?: string;
  promoId?: string;
  adPackageId?: string;
  transactionId?: string;
  postId?: string;
  data?: Record<string, unknown>;
  country?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  deviceType?: string;
  browser?: string;
}) {
  return prisma.analyticsLog.create({
    data: {
      eventType: params.eventType as any,
      userId: params.userId,
      sessionId: params.sessionId,
      venueId: params.venueId,
      promoId: params.promoId,
      adPackageId: params.adPackageId,
      transactionId: params.transactionId,
      postId: params.postId,
      data: params.data as any,
      country: params.country,
      city: params.city,
      latitude: params.latitude,
      longitude: params.longitude,
      deviceType: params.deviceType,
      browser: params.browser,
    },
  });
}
