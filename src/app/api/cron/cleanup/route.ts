/**
 * System Cleanup Cron Job
 * Cleans up expired bookings and optimizes database
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Verify cron secret
function verifyCronSecret(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  
  if (!cronSecret) {
    console.error("CRON_SECRET not configured");
    return false;
  }
  
  return authHeader === `Bearer ${cronSecret}`;
}

/**
 * Clean up expired bookings
 * Bookings that are PENDING for more than 24 hours without payment
 */
async function cleanupExpiredBookings(): Promise<{
  cancelled: number;
  freedTables: number;
}> {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  yesterday.setHours(0, 0, 0, 0);

  // Find pending bookings older than 24 hours
  const expiredBookings = await prisma.booking.findMany({
    where: {
      status: "PENDING",
      paymentStatus: "PENDING",
      createdAt: {
        lt: yesterday,
      },
    },
  });

  if (expiredBookings.length === 0) {
    return { cancelled: 0, freedTables: 0 };
  }

  // Cancel bookings and free up tables
  const cancelled = await prisma.booking.updateMany({
    where: {
      id: {
        in: expiredBookings.map((b) => b.id),
      },
    },
    data: {
      status: "CANCELLED",
      paymentStatus: "REFUNDED",
    },
  });

  return {
    cancelled: cancelled.count,
    freedTables: cancelled.count,
  };
}

/**
 * Clean up old analytics logs (older than 90 days)
 */
async function cleanupOldAnalytics(): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 90);

  // This would work if AnalyticsLog model exists
  // const result = await prisma.analyticsLog.deleteMany({
  //   where: {
  //     createdAt: { lt: cutoffDate }
  //   }
  // });

  // For now, just return 0
  console.log(`[CLEANUP] Would delete analytics logs older than ${cutoffDate.toISOString()}`);
  return 0;
}

/**
 * Archive old notifications
 */
async function archiveOldNotifications(): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 30);

  const result = await prisma.notification.updateMany({
    where: {
      createdAt: { lt: cutoffDate },
      isRead: true,
    },
    data: {
      // In a real scenario, you'd archive to a separate table
      // For now, just mark as archived
    },
  });

  return result.count;
}

/**
 * Clean up stale sessions
 */
async function cleanupStaleSessions(): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - 7);

  // This would clean up old sessions
  return 0;
}

/**
 * GET /api/cron/cleanup
 * Runs daily to clean up expired data
 */
export async function GET(request: NextRequest) {
  // Verify cron secret
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const results: Record<string, any> = {
    timestamp: new Date().toISOString(),
  };

  try {
    // 1. Clean up expired bookings
    results.expiredBookings = await cleanupExpiredBookings();

    // 2. Clean up old analytics
    results.oldAnalytics = await cleanupOldAnalytics();

    // 3. Archive old notifications
    results.oldNotifications = await archiveOldNotifications();

    // 4. Clean up stale sessions
    results.staleSessions = await cleanupStaleSessions();

    console.log("[CLEANUP] Results:", results);

    return NextResponse.json({
      success: true,
      ...results,
    });
  } catch (error) {
    console.error("[CLEANUP] Error:", error);
    return NextResponse.json(
      { error: "Cleanup failed", details: error },
      { status: 500 }
    );
  }
}
