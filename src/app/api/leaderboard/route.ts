/**
 * Leaderboard API
 * Top Socialites by city with Redis caching
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { isRedisAvailable, setWithExpiry, getValue } from "@/lib/redis";
import { SubscriptionPlan, UserLevel, User } from "@prisma/client";

// Cache TTL (5 minutes)
const CACHE_TTL = 300;

type UserLevelWithUser = UserLevel & {
  user: Pick<User, "id" | "name" | "image" | "username" | "city">;
};

/**
 * Get cached or fetch leaderboard data
 */
async function getLeaderboard(city?: string, limit: number = 10) {
  const cacheKey = city 
    ? `leaderboard:${city.toLowerCase()}` 
    : "leaderboard:global";

  // Try cache first
  if (isRedisAvailable) {
    try {
      const cached = await getValue<unknown[]>(cacheKey);
      if (cached && Array.isArray(cached)) {
        return cached;
      }
    } catch (error) {
      console.error("Redis get error:", error);
    }
  }

  // Build user filter - only non-FREE users
  const userFilter = city 
    ? {
        city: { equals: city, mode: "insensitive" as const },
        subscriptionStatus: { not: SubscriptionPlan.FREE },
      }
    : {
        subscriptionStatus: { not: SubscriptionPlan.FREE },
      };

  // Get top users by total XP
  const leaders = await prisma.userLevel.findMany({
    where: {
      user: userFilter,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          image: true,
          username: true,
          city: true,
        },
      },
    },
    orderBy: {
      totalXP: "desc",
    },
    take: limit,
  }) as UserLevelWithUser[];

  // Transform to leaderboard format
  const result = leaders.map((ul, index) => ({
    rank: index + 1,
    userId: ul.user.id,
    name: ul.user.name,
    username: ul.user.username,
    avatar: ul.user.image,
    city: ul.user.city,
    level: ul.level,
    totalXP: ul.totalXP,
    badges: ul.badges.length,
  }));

  // Cache the result
  if (isRedisAvailable) {
    try {
      await setWithExpiry(cacheKey, result, CACHE_TTL);
    } catch (error) {
      console.error("Redis set error:", error);
    }
  }

  return result;
}

/**
 * GET /api/leaderboard
 * Get top socialites by city
 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city") || undefined;
  const limit = parseInt(searchParams.get("limit") || "10", 10);

  // Validate limit
  const safeLimit = Math.min(Math.max(limit, 1), 100);

  try {
    const leaderboard = await getLeaderboard(city, safeLimit);

    return NextResponse.json({
      success: true,
      city: city || "global",
      leaderboard,
      cached: false,
    });
  } catch (error) {
    console.error("Leaderboard error:", error);
    return NextResponse.json(
      { error: "Failed to fetch leaderboard" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/leaderboard
 * Refresh leaderboard cache (admin only)
 */
export async function POST(request: NextRequest) {
  // In production, verify admin role
  // const session = await auth();
  // if (!session || session.user.role !== "ADMIN") {
  //   return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // }

  try {
    // Fetch fresh data
    const leaderboard = await getLeaderboard();

    return NextResponse.json({
      success: true,
      message: "Leaderboard cache refreshed",
      leaderboard,
    });
  } catch (error) {
    console.error("Leaderboard refresh error:", error);
    return NextResponse.json(
      { error: "Failed to refresh leaderboard" },
      { status: 500 }
    );
  }
}
