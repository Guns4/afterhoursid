import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

/**
 * Global Analytics API
 * Provides GMV (Gross Merchandise Value) and other revenue metrics
 * Uses pre-aggregated data from AnalyticsSummary table for performance
 */

// Helper to get date range
function getDateRange(period: string) {
  const now = new Date();
  let startDate: Date;
  const endDate = now;

  switch (period) {
    case "daily":
      startDate = new Date(now.setHours(0, 0, 0, 0));
      break;
    case "weekly":
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 7);
      break;
    case "monthly":
      startDate = new Date(now);
      startDate.setMonth(startDate.getMonth() - 1);
      break;
    case "yearly":
      startDate = new Date(now);
      startDate.setFullYear(startDate.getFullYear() - 1);
      break;
    default:
      startDate = new Date(now);
      startDate.setDate(startDate.getDate() - 30);
  }

  return { startDate, endDate };
}

// GET - Fetch revenue analytics
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    // Only admins and marketing can access global stats
    if (!session?.user || !["ADMIN", "MARKETING"].includes((session.user as any).role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const period = searchParams.get("period") || "monthly";
    const venueId = searchParams.get("venueId");

    const { startDate, endDate } = getDateRange(period);

    // Build transaction filter
    const transactionFilter: any = {
      status: {
        in: ["SETTLEMENT", "CAPTURE", "CHECKED_IN"],
      },
      createdAt: {
        gte: startDate,
        lte: endDate,
      },
    };

    if (venueId) {
      transactionFilter.venueId = venueId;
    }

    // Get aggregate stats (pre-aggregated)
    const summary = await prisma.analyticsSummary.findFirst({
      where: {
        period: period.toUpperCase() as any,
        venueId: venueId || null,
        dateStart: {
          gte: startDate,
        },
      },
      orderBy: {
        dateStart: "desc",
      },
    });

    // If pre-aggregated data exists, return it
    if (summary) {
      return NextResponse.json({
        source: "pre_aggregated",
        period,
        venueId: venueId || null,
        dateRange: {
          start: summary.dateStart,
          end: summary.dateEnd,
        },
        revenue: {
          totalGMV: summary.totalGMV,
          totalBookings: summary.totalBookings,
          settledAmount: summary.settledAmount,
          failedAmount: summary.failedAmount,
          averageOrderValue: summary.totalBookings > 0 
            ? summary.settledAmount / summary.totalBookings 
            : 0,
        },
        engagement: {
          totalViews: summary.totalViews,
          uniqueVisitors: summary.uniqueVisitors,
          totalLikes: summary.totalLikes,
          totalComments: summary.totalComments,
        },
        live: {
          sessions: summary.liveSessions,
          watchTime: summary.totalWatchTime,
        },
        promo: {
          impressions: summary.promoImpressions,
          clicks: summary.promoClicks,
          conversions: summary.promoConversions,
        },
        ads: {
          impressions: summary.adImpressions,
          clicks: summary.adClicks,
          conversions: summary.adConversions,
          spend: summary.adSpend,
          roi: summary.adSpend > 0 
            ? ((summary.adConversions * 100) / summary.adSpend - 100) 
            : 0,
        },
      });
    }

    // Fallback: Calculate from transactions
    const [transactions, totalStats] = await Promise.all([
      prisma.transaction.findMany({
        where: transactionFilter,
        select: {
          amount: true,
          status: true,
          createdAt: true,
        },
        orderBy: {
          createdAt: "desc",
        },
      }),
      prisma.transaction.aggregate({
        where: transactionFilter,
        _sum: {
          amount: true,
        },
        _count: true,
      }),
    ]);

    const settledAmount = transactions
      .filter((t) => ["SETTLEMENT", "CAPTURE", "CHECKED_IN"].includes(t.status))
      .reduce((sum, t) => sum + t.amount, 0);

    const failedAmount = transactions
      .filter((t) => t.status === "DENIED" || t.status === "EXPIRED")
      .reduce((sum, t) => sum + t.amount, 0);

    // Calculate daily breakdown
    const dailyMap = new Map<string, { count: number; total: number }>();
    transactions.forEach((t) => {
      const dateKey = t.createdAt.toISOString().split("T")[0];
      const existing = dailyMap.get(dateKey) || { count: 0, total: 0 };
      existing.count += 1;
      existing.total += t.amount;
      dailyMap.set(dateKey, existing);
    });

    const dailyBreakdown = Array.from(dailyMap.entries())
      .map(([date, data]) => ({ date, count: data.count, total: data.total }))
      .sort((a, b) => b.date.localeCompare(a.date))
      .slice(0, 30);

    return NextResponse.json({
      source: "realtime",
      period,
      venueId: venueId || null,
      dateRange: {
        start: startDate,
        end: endDate,
      },
      revenue: {
        totalGMV: settledAmount + failedAmount,
        totalBookings: transactions.length,
        settledAmount,
        failedAmount,
        averageOrderValue: transactions.length > 0 ? settledAmount / transactions.length : 0,
      },
      dailyBreakdown,
    });
  } catch (error) {
    console.error("[GlobalStats] GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}

// POST - Trigger nightly aggregation manually (for testing)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user || (session.user as any).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Import and run the aggregation function
    const { runNightlyAggregation } = await import("@/lib/analytics-aggregator");
    await runNightlyAggregation();

    return NextResponse.json({
      success: true,
      message: "Nightly aggregation completed",
    });
  } catch (error) {
    console.error("[GlobalStats] POST error:", error);
    return NextResponse.json(
      { error: "Failed to run aggregation" },
      { status: 500 }
    );
  }
}
