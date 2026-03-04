import { auth } from "@/app/api/auth/[...nextauth]/route";
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

/**
 * Admin Sales Dashboard API
 * Returns all sales analytics data for the dashboard
 */
export async function GET() {
  try {
    // Check authentication and admin role
    const session = await auth();
    if (!session?.user || session.user.role !== "ADMIN") {
      return NextResponse.json(
        { success: false, error: "Unauthorized - Admin access required" },
        { status: 401 }
      );
    }

    // Get current date info for timezone-aware queries (Indonesia: UTC+7)
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0);
    const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
    
    // Yesterday for comparison
    const yesterday = new Date(todayStart);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStart = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 0, 0, 0);
    const yesterdayEnd = new Date(yesterday.getFullYear(), yesterday.getMonth(), yesterday.getDate(), 23, 59, 59, 999);

    // Get start of current month
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    // 1. Calculate Total Revenue (all SETTLEMENT transactions)
    const totalRevenue = await prisma.transaction.aggregate({
      where: { status: "SETTLEMENT" },
      _sum: { amount: true },
      _count: { id: true },
    });

    // 2. Calculate Monthly Recurring Revenue (MRR) - this month's revenue
    const monthlyRevenue = await prisma.transaction.aggregate({
      where: {
        status: "SETTLEMENT",
        createdAt: {
          gte: monthStart,
          lte: todayEnd,
        },
      },
      _sum: { amount: true },
    });

    // 3. Calculate Today's Revenue for comparison
    const todayRevenue = await prisma.transaction.aggregate({
      where: {
        status: "SETTLEMENT",
        createdAt: {
          gte: todayStart,
          lte: todayEnd,
        },
      },
      _sum: { amount: true },
    });

    // 4. Yesterday's Revenue for comparison (Revenue Glow feature)
    const yesterdayRevenue = await prisma.transaction.aggregate({
      where: {
        status: "SETTLEMENT",
        createdAt: {
          gte: yesterdayStart,
          lte: yesterdayEnd,
        },
      },
      _sum: { amount: true },
    });

    // 5. Active Subscribers (Silver, Gold, Platinum)
    const [silverCount, goldCount, platinumCount] = await Promise.all([
      prisma.user.count({ where: { subscriptionStatus: "SILVER" } }),
      prisma.user.count({ where: { subscriptionStatus: "GOLD" } }),
      prisma.user.count({ where: { subscriptionStatus: "PLATINUM" } }),
    ]);

    const activeSubscribers = silverCount + goldCount + platinumCount;
    const totalUsers = await prisma.user.count();

    // 6. Calculate Conversion Rate (Free -> Premium)
    const freeUsers = totalUsers - activeSubscribers;
    const conversionRate = totalUsers > 0 ? (activeSubscribers / totalUsers) * 100 : 0;

    // 7. Subscription Distribution for Pie Chart
    const planDistributionRaw = await prisma.user.groupBy({
      by: ["subscriptionStatus"],
      _count: { subscriptionStatus: true },
    });

    // 8. Revenue Trend (last 30 days for chart)
    const thirtyDaysAgo = new Date(todayStart);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const revenueTrendRaw = await prisma.transaction.groupBy({
      by: ["createdAt"],
      where: {
        status: "SETTLEMENT",
        createdAt: {
          gte: thirtyDaysAgo,
        },
      },
      _sum: { amount: true },
      _count: { id: true },
      orderBy: { createdAt: "asc" },
    });

    // Group by date for chart
    const dailyRevenue: Record<string, number> = {};
    revenueTrendRaw.forEach((item: { createdAt: Date; _sum: { amount: number | null } }) => {
      const date = item.createdAt.toISOString().split("T")[0];
      dailyRevenue[date] = (dailyRevenue[date] || 0) + (item._sum.amount || 0);
    });

    // 9. Recent Transactions (last 10)
    const recentTransactions = await prisma.transaction.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: {
        user: {
          select: { name: true, email: true },
        },
      },
    });

    // 10. Lead Tracking - Total WhatsApp Clicks
    const totalLeadClicks = await prisma.leadClick.count();

    // 11. This month's lead clicks
    const monthlyLeadClicks = await prisma.leadClick.count({
      where: {
        createdAt: {
          gte: monthStart,
          lte: todayEnd,
        },
      },
    });

    // Format response
    const response = {
      success: true,
      data: {
        // Revenue Stats
        totalRevenue: totalRevenue._sum.amount || 0,
        totalTransactions: totalRevenue._count.id || 0,
        monthlyRevenue: monthlyRevenue._sum.amount || 0,
        todayRevenue: todayRevenue._sum.amount || 0,
        yesterdayRevenue: yesterdayRevenue._sum.amount || 0,
        
        // Active Subscribers
        activeSubscribers,
        silverCount,
        goldCount,
        platinumCount,
        
        // Conversion Rate
        conversionRate: parseFloat(conversionRate.toFixed(2)),
        
        // Plan Distribution (for pie chart)
        planDistribution: planDistributionRaw.map((p: { subscriptionStatus: string; _count: { subscriptionStatus: number } }) => ({
          status: p.subscriptionStatus,
          count: p._count.subscriptionStatus,
        })),
        
        // Revenue Trend (for line chart)
        revenueTrend: Object.entries(dailyRevenue).map(([date, amount]) => ({
          date,
          amount,
        })),
        
        // Lead Tracking (the 'Money' data)
        totalLeadClicks,
        monthlyLeadClicks,
        
        // Recent Transactions
        recentTransactions: recentTransactions.map((t: { id: string; orderId: string; amount: number; status: string; paymentMethod: string | null; createdAt: Date; user: { name: string | null; email: string | null } }) => ({
          id: t.id,
          orderId: t.orderId,
          userName: t.user.name || "Unknown",
          userEmail: t.user.email || "",
          amount: t.amount,
          status: t.status,
          paymentMethod: t.paymentMethod,
          createdAt: t.createdAt.toISOString(),
        })),
      },
    };

    return NextResponse.json(response);
  } catch (error) {
    console.error("[Admin Stats API] Error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch dashboard stats" },
      { status: 500 }
    );
  }
}
