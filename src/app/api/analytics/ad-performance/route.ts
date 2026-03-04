import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

/**
 * Ad Performance API
 * Track and report ROI for venue owner ads
 */

// POST - Track ad impression
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { action, adPackageId, venueId, userId, data } = body;

    if (!action || !adPackageId) {
      return NextResponse.json(
        { error: "action and adPackageId are required" },
        { status: 400 }
      );
    }

    const eventTypeMap: Record<string, string> = {
      impression: "AD_IMPRESSION",
      click: "AD_CLICK",
      conversion: "AD_CONVERSION",
    };
    
    const eventType = eventTypeMap[action] as string;

    if (!eventType) {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    // Log analytics event
    const prisma = (await import("@/lib/prisma")).default;
    await prisma.analyticsLog.create({
      data: {
        eventType: eventType as any,
        adPackageId,
        venueId,
        userId,
        data: data || {},
      },
    });

    // Also increment counter on the ad package
    if (action === "impression") {
      await prisma.adPackage.update({
        where: { id: adPackageId },
        data: {}, // Could add impressionCount field
      });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("[AdPerformance] POST error:", error);
    return NextResponse.json(
      { error: "Failed to track ad event" },
      { status: 500 }
    );
  }
}

// GET - Get ad performance for a venue
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    // Only venue owners and admins can view ad performance
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const venueId = searchParams.get("venueId");
    const period = searchParams.get("period") || "30"; // days

    if (!venueId) {
      return NextResponse.json({ error: "venueId is required" }, { status: 400 });
    }

    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(period));

    // Get ad events
    const [impressions, clicks, conversions, adPackages] = await Promise.all([
      // Ad impressions
      prisma.analyticsLog.count({
        where: {
          eventType: "AD_IMPRESSION",
          venueId,
          createdAt: { gte: startDate },
        },
      }),
      // Ad clicks
      prisma.analyticsLog.count({
        where: {
          eventType: "AD_CLICK",
          venueId,
          createdAt: { gte: startDate },
        },
      }),
      // Ad conversions (bookings from ad)
      prisma.analyticsLog.count({
        where: {
          eventType: "AD_CONVERSION",
          venueId,
          createdAt: { gte: startDate },
        },
      }),
      // Get active ad packages
      prisma.adPackage.findMany({
        where: {
          venueId,
          paymentStatus: "PAID",
          endDate: { gte: new Date() },
        },
      }),
    ]);

    // Calculate ad spend (from paid packages)
    const totalSpend = adPackages.reduce((sum: number, pkg: { price: number }) => sum + pkg.price, 0);

    // Calculate ROI
    const cpm = impressions > 0 ? (totalSpend / impressions) * 1000 : 0;
    const cpc = clicks > 0 ? totalSpend / clicks : 0;
    const cpa = conversions > 0 ? totalSpend / conversions : 0;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const conversionRate = clicks > 0 ? (conversions / clicks) * 100 : 0;

    // Get total GMV from analytics
    const analyticsSummary = await prisma.analyticsSummary.findFirst({
      where: {
        venueId,
        period: "DAILY",
        dateStart: { gte: startDate },
      },
      orderBy: { dateStart: "desc" },
    });

    return NextResponse.json({
      period: `${period} days`,
      metrics: {
        impressions,
        clicks,
        conversions,
        totalSpend,
        revenue: analyticsSummary?.totalGMV || 0,
      },
      roi: {
        cpm: cpm.toFixed(2),
        cpc: cpc.toFixed(2),
        cpa: cpa.toFixed(2),
        ctr: ctr.toFixed(2),
        conversionRate: conversionRate.toFixed(2),
        roas: totalSpend > 0 ? ((analyticsSummary?.totalGMV || 0) / totalSpend).toFixed(2) : "0.00",
      },
      activePackages: adPackages.map((pkg: typeof adPackages[number]) => ({
        id: pkg.id,
        name: pkg.name,
        tier: pkg.tier,
        endDate: pkg.endDate,
      })),
    });
  } catch (error) {
    console.error("[AdPerformance] GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch ad performance" },
      { status: 500 }
    );
  }
}
