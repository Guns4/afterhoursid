import prisma from "@/lib/prisma";

/**
 * Data Retention Policy
 * Automatically deletes story logs older than 30 days
 * This helps maintain database efficiency and user privacy
 */

const STORY_RETENTION_DAYS = 30;

/**
 * Delete expired stories (older than 30 days)
 * Can be called via cron job or scheduled task
 * @returns Number of deleted records
 */
export async function cleanupExpiredStories(): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - STORY_RETENTION_DAYS);

  try {
    // Delete expired STORY type posts
    const result = await prisma.post.deleteMany({
      where: {
        type: "STORY",
        createdAt: {
          lt: cutoffDate,
        },
      },
    });

    console.log(`[DataRetention] Deleted ${result.count} expired story records`);
    return result.count;
  } catch (error) {
    console.error("[DataRetention] Error cleaning up expired stories:", error);
    throw error;
  }
}

/**
 * Get count of stories that will be expired (for monitoring)
 */
export async function getExpiredStoryCount(): Promise<number> {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - STORY_RETENTION_DAYS);

  try {
    return await prisma.post.count({
      where: {
        type: "STORY",
        createdAt: {
          lt: cutoffDate,
        },
      },
    });
  } catch (error) {
    console.error("[DataRetention] Error counting expired stories:", error);
    return 0;
  }
}

/**
 * Cleanup orphaned data (posts without valid user reference)
 */
export async function cleanupOrphanedPosts(): Promise<number> {
  try {
    // Get all valid user IDs
    const users = await prisma.user.findMany({
      select: { id: true },
    });
    const validUserIds = users.map((u: { id: string }) => u.id);

    const result = await prisma.post.deleteMany({
      where: {
        userId: {
          notIn: validUserIds,
        },
      },
    });

    console.log(`[DataRetention] Deleted ${result.count} orphaned post records`);
    return result.count;
  } catch (error) {
    console.error("[DataRetention] Error cleaning up orphaned posts:", error);
    throw error;
  }
}
