import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { sendWeeklyReportEmail, generateWhatsAppWeeklySummary, WeeklyReportData } from "@/lib/email";

/**
 * Weekly Report Cron Job
 * 
 * This endpoint generates and sends weekly performance reports to the admin.
 * Protected by CRON_SECRET to prevent unauthorized access.
 * 
 * Schedule: Every Monday at 08:00 WIB
 * 
 * To test: curl -X POST "http://localhost:3000/api/cron/weekly-report" \
 *   -H "Content-Type: application/json" \
 *   -d "{\"secret\": \"your-cron-secret\"}"
 */

// CRON_SECRET from environment
const CRON_SECRET = process.env.CRON_SECRET || "default-cron-secret-change-me";

/**
 * Aggregate weekly report data from database
 */
async function aggregateWeeklyReportData(): Promise<WeeklyReportData> {
  // Calculate date ranges (WIB timezone - UTC+7)
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 7, 0, 0);
  
  // 7 days ago
  const sevenDaysAgo = new Date(today);
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
  
  // 14 days ago (for comparison)
  const fourteenDaysAgo = new Date(today);
  fourteenDaysAgo.setDate(fourteenDaysAgo.getDate() - 14);

  // 1. Total Revenue (last 7 days with SETTLEMENT status)
  const totalRevenueResult = await prisma.transaction.aggregate({
    where: {
      status: "SETTLEMENT",
      createdAt: {
        gte: sevenDaysAgo,
        lte: today,
      },
    },
    _sum: { amount: true },
  });

  // 2. Previous week revenue (7-14 days ago)
  const previousWeekRevenueResult = await prisma.transaction.aggregate({
    where: {
      status: "SETTLEMENT",
      createdAt: {
        gte: fourteenDaysAgo,
        lt: sevenDaysAgo,
      },
    },
    _sum: { amount: true },
  });

  // 3. New Users (registered in last 7 days)
  const newUsers = await prisma.user.count({
    where: {
      createdAt: {
        gte: sevenDaysAgo,
        lte: today,
      },
    },
  });

  // 4. Previous week new users
  const previousWeekNewUsers = await prisma.user.count({
    where: {
      createdAt: {
        gte: fourteenDaysAgo,
        lt: sevenDaysAgo,
      },
    },
  });

  // 5. Subscription distribution (current active subscribers)
  const [silverCount, goldCount, platinumCount] = await Promise.all([
    prisma.user.count({ where: { subscriptionStatus: "SILVER" } }),
    prisma.user.count({ where: { subscriptionStatus: "GOLD" } }),
    prisma.user.count({ where: { subscriptionStatus: "PLATINUM" } }),
  ]);

  // 6. Top Venues by WhatsApp clicks (last 7 days)
  const topVenuesResult = await prisma.leadClick.groupBy({
    by: ["venueUserId"],
    where: {
      createdAt: {
        gte: sevenDaysAgo,
        lte: today,
      },
    },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 5,
  });

  // Get venue names
  const venueUserIds = topVenuesResult.map((v) => v.venueUserId);
  const venueUsers = await prisma.user.findMany({
    where: { id: { in: venueUserIds } },
    select: { id: true, name: true, username: true },
  });

  const venueMap = new Map(venueUsers.map((u) => [u.id, u.name || u.username || "Unknown"]));

  const topVenues = topVenuesResult.map((v) => ({
    name: venueMap.get(v.venueUserId) || "Unknown",
    clicks: v._count.id,
  }));

  // 7. Top Cities by user activity (last 7 days)
  const topCitiesResult = await prisma.user.groupBy({
    by: ["city"],
    where: {
      createdAt: {
        gte: sevenDaysAgo,
        lte: today,
      },
      city: { not: null },
    },
    _count: { id: true },
    orderBy: { _count: { id: "desc" } },
    take: 5,
  });

  const topCities = topCitiesResult.map((c) => ({
    city: c.city || "Unknown",
    count: c._count.id,
  }));

  // 8. Total Lead Clicks (last 7 days)
  const totalLeadClicks = await prisma.leadClick.count({
    where: {
      createdAt: {
        gte: sevenDaysAgo,
        lte: today,
      },
    },
  });

  // 9. Previous week lead clicks
  const previousWeekLeadClicks = await prisma.leadClick.count({
    where: {
      createdAt: {
        gte: fourteenDaysAgo,
        lt: sevenDaysAgo,
      },
    },
  });

  // Calculate growth percentages
  const totalRevenue = totalRevenueResult._sum.amount || 0;
  const previousWeekRevenue = previousWeekRevenueResult._sum.amount || 0;
  const revenueGrowth = previousWeekRevenue > 0 
    ? ((totalRevenue - previousWeekRevenue) / previousWeekRevenue) * 100 
    : 0;
  
  const userGrowth = previousWeekNewUsers > 0 
    ? ((newUsers - previousWeekNewUsers) / previousWeekNewUsers) * 100 
    : 0;

  // Format date range for display
  const formatDate = (date: Date) => {
    return date.toLocaleDateString("id-ID", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return {
    startDate: formatDate(sevenDaysAgo),
    endDate: formatDate(today),
    totalRevenue,
    previousWeekRevenue,
    revenueGrowth,
    newUsers,
    previousWeekNewUsers,
    userGrowth,
    silverCount,
    goldCount,
    platinumCount,
    topVenues,
    topCities,
    totalLeadClicks,
    previousWeekLeadClicks,
  };
}

/**
 * GET handler - for testing (should use POST in production)
 */
export async function GET(request: NextRequest) {
  return POST(request);
}

/**
 * POST handler - Cron job trigger
 */
export async function POST(request: NextRequest) {
  try {
    // Parse request body
    const body = await request.json();
    const { secret } = body;

    // Verify CRON_SECRET
    if (secret !== CRON_SECRET) {
      console.error("[Weekly Report] Unauthorized - Invalid secret");
      return NextResponse.json(
        { success: false, error: "Unauthorized - Invalid CRON_SECRET" },
        { status: 401 }
      );
    }

    console.log("[Weekly Report] Starting weekly report generation...");

    // Get admin email from environment
    const adminEmail = process.env.ADMIN_EMAIL;
    if (!adminEmail) {
      console.error("[Weekly Report] ADMIN_EMAIL not configured");
      return NextResponse.json(
        { success: false, error: "ADMIN_EMAIL not configured" },
        { status: 500 }
      );
    }

    // Aggregate data
    const reportData = await aggregateWeeklyReportData();
    console.log("[Weekly Report] Data aggregated:", JSON.stringify(reportData, null, 2));

    // Send email report
    const emailResult = await sendWeeklyReportEmail(adminEmail, reportData);
    
    if (!emailResult.success) {
      console.error("[Weekly Report] Failed to send email:", emailResult.error);
      return NextResponse.json(
        { success: false, error: "Failed to send email", details: emailResult.error },
        { status: 500 }
      );
    }

    // Generate WhatsApp summary (for future WhatsApp Business API integration)
    const whatsappSummary = generateWhatsAppWeeklySummary(reportData);
    console.log("[Weekly Report] WhatsApp summary generated (mock):", whatsappSummary);

    console.log("[Weekly Report] Weekly report sent successfully to:", adminEmail);

    return NextResponse.json({
      success: true,
      message: "Weekly report sent successfully",
      data: {
        email: adminEmail,
        messageId: emailResult.messageId,
        reportDate: reportData,
        whatsappSummary: whatsappSummary, // Included for future integration
      },
    });
  } catch (error) {
    console.error("[Weekly Report] Error:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
