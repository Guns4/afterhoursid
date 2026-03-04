import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { decryptData } from "@/lib/encryption";

/**
 * GET /api/explore
 * 
 * Query Parameters:
 * - city: Filter by city (Jakarta, Bali, Surabaya, Medan, dll)
 * - category: Filter by category (Club, Karaoke, Bar, Spa, Rooftop)
 * - q: Search query for venue name
 * 
 * Returns list of venues with their posts and story status
 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const city = searchParams.get("city");
    const category = searchParams.get("category");
    const query = searchParams.get("q");

    // Build dynamic where clause
    const whereClause: any = {
      role: "OWNER", // Only show business accounts
      // isDeleted filter will be applied after Prisma regenerate
    };

    // City filter (from address)
    if (city && city !== "Semua") {
      whereClause.address = {
        contains: city,
        mode: "insensitive",
      };
    }

    // Category filter (using jobTitle as category)
    if (category && category !== "Semua") {
      whereClause.jobTitle = {
        contains: category,
        mode: "insensitive",
      };
    }

    // Search query (venue name)
    if (query) {
      whereClause.OR = [
        { name: { contains: query, mode: "insensitive" } },
        { username: { contains: query, mode: "insensitive" } },
      ];
    }

    // Fetch venues with posts and stories
    const venues = await prisma.user.findMany({
      where: whereClause,
      include: {
        posts: {
          where: { type: "FEED" },
          take: 1,
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            imageUrl: true,
            caption: true,
          },
        },
      },
      // Sort by Premium: Platinum first, then Gold, Silver, Free
      orderBy: [
        { subscriptionStatus: "desc" },
        { posts: { _count: "desc" } }, // Most posts first
      ],
    });

    // Calculate story status for each venue
    // Check if they have a story from last 24 hours
    const venuesWithStories = await Promise.all(
      venues.map(async (venue: any) => {
        // Check for recent story
        const recentStory = await prisma.post.findFirst({
          where: {
            userId: venue.id,
            type: "STORY",
            createdAt: {
              gte: new Date(Date.now() - 24 * 60 * 60 * 1000), // Last 24 hours
            },
          },
          orderBy: { createdAt: "desc" },
        });

        // Decrypt address for display
        const decryptedAddress = venue.address ? decryptData(venue.address) : null;

        return {
          id: venue.id,
          name: venue.name,
          username: venue.username,
          image: venue.image,
          address: decryptedAddress,
          jobTitle: venue.jobTitle, // Category
          subscriptionStatus: venue.subscriptionStatus,
          isPlatinum: venue.subscriptionStatus === "PLATINUM",
          hasActiveStory: !!recentStory,
          coverPhoto: venue.posts[0] || null,
        };
      })
    );

    return NextResponse.json({
      success: true,
      count: venuesWithStories.length,
      data: venuesWithStories,
    });
  } catch (error) {
    console.error("Explore API error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch venues" },
      { status: 500 }
    );
  }
}
