import { NextRequest, NextResponse } from "next/server";

/**
 * Cron Job: Notification Cleanup
 * Runs daily to clean up old read notifications
 * 
 * Vercel Cron Schedule: daily at 2:00 AM UTC
 */

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    // Dynamic import to avoid initialization issues
    const prisma = (await import("@/lib/prisma")).default;

    const now = new Date();
    const thirtyDaysAgo = new Date(now);
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    // Delete old archived notifications (older than 30 days)
    const archivedResult = await prisma.notification.deleteMany({
      where: {
        isArchived: true,
        createdAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    // Delete old read notifications (older than 30 days)
    const readResult = await prisma.notification.deleteMany({
      where: {
        isRead: true,
        isArchived: false,
        createdAt: {
          lt: thirtyDaysAgo,
        },
      },
    });

    // Delete very old unread notifications (older than 90 days)
    const ninetyDaysAgo = new Date(now);
    ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

    const oldResult = await prisma.notification.deleteMany({
      where: {
        createdAt: {
          lt: ninetyDaysAgo,
        },
      },
    });

    console.log(`[NotificationCleanup] Deleted: ${archivedResult.count} archived, ${readResult.count} read, ${oldResult.count} old`);

    return NextResponse.json({
      success: true,
      deleted: {
        archived: archivedResult.count,
        read: readResult.count,
        old: oldResult.count,
        total: archivedResult.count + readResult.count + oldResult.count,
      },
    });
  } catch (error) {
    console.error("[NotificationCleanup] Error:", error);
    return NextResponse.json(
      { error: "Cleanup failed" },
      { status: 500 }
    );
  }
}

// Also support POST for manual triggering
export async function POST(request: NextRequest) {
  return GET(request);
}
