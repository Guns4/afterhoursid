import { NextResponse } from "next/server";
import { cleanupExpiredStories, getExpiredStoryCount } from "@/lib/dataRetention";

/**
 * Cron API endpoint for data retention policy
 * Can be triggered via external cron service (e.g., Vercel Cron, GitHub Actions)
 * 
 * Schedule: Run daily at 00:00 UTC
 * 
 * Protection: This endpoint should be secured with a cron secret
 * Add to your crontab or Vercel cron.json:
 * {
 *   "crons": [
 *     {
 *       "path": "/api/cron/data-retention",
 *       "schedule": "0 0 * * *"
 *     }
 *   ]
 * }
 */

export async function GET(request: Request) {
  // Verify cron secret for security
  const cronSecret = request.headers.get("x-cron-secret");
  const expectedSecret = process.env.CRON_SECRET;

  // Allow local development without secret
  if (expectedSecret && cronSecret !== expectedSecret) {
    return NextResponse.json(
      { error: "Unauthorized - Invalid cron secret" },
      { status: 401 }
    );
  }

  try {
    // First, check how many stories will be expired
    const expiredCount = await getExpiredStoryCount();
    
    // Run cleanup
    const deletedCount = await cleanupExpiredStories();

    return NextResponse.json({
      success: true,
      message: `Data retention cleanup completed`,
      expiredStoriesFound: expiredCount,
      storiesDeleted: deletedCount,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Data retention cron error:", error);
    return NextResponse.json(
      { error: "Failed to run data retention cleanup" },
      { status: 500 }
    );
  }
}
