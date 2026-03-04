import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Fetch active promos based on category and location
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get("category");
    const city = searchParams.get("city");
    const limit = parseInt(searchParams.get("limit") || "10");

    const now = new Date();

    // Build where clause
    const where: any = {
      isActive: true,
      startDate: { lte: now },
      endDate: { gte: now },
    };

    if (category) {
      where.category = category;
    }

    if (city) {
      where.city = city;
    }

    // Get promos
    const promos = await prisma.promo.findMany({
      where,
      include: {
        venue: {
          select: {
            id: true,
            name: true,
            address: true,
            coverImage: true,
            category: true,
            tier: true,
          },
        },
      },
      orderBy: [
        { badge: "desc" },
        { createdAt: "desc" },
      ],
      take: limit,
    });

    // Add badge label for display
    const promosWithBadge = promos.map((promo: typeof promos[number]) => ({
      ...promo,
      badgeLabel: getBadgeLabel(promo.badge),
    }));

    return NextResponse.json({ promos: promosWithBadge });
  } catch (error) {
    console.error("[Promo API] Error:", error);
    return NextResponse.json({ error: "Failed to fetch promos" }, { status: 500 });
  }
}

// Helper to get badge display label
function getBadgeLabel(badge: string | null): string {
  switch (badge) {
    case "Limited Time":
      return "⏰ Limited Time";
    case "Member Only":
      return "⭐ Member Only";
    case "New":
      return "🆕 New";
    case "Hot":
      return "🔥 Hot";
    case "Exclusive":
      return "💎 Exclusive";
    default:
      return "";
  }
}
