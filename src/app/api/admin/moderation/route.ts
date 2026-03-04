import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

// GET - Fetch moderation queue
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user || !["ADMIN", "MARKETING"].includes((session.user as any).role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "PENDING";
    const type = searchParams.get("type");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const where: any = {};
    
    if (status !== "all") {
      where.status = status;
    }

    if (type) {
      where.type = type;
    }

    const [items, total] = await Promise.all([
      prisma.moderationQueue.findMany({
        where,
        orderBy: [
          { priority: "desc" },
          { createdAt: "desc" },
        ],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.moderationQueue.count({ where }),
    ]);

    // Get content details for each item
    const itemsWithContent = await Promise.all(
      items.map(async (item: typeof items[number]) => {
        let content = null;
        
        switch (item.contentType) {
          case "VenueReview":
            content = await prisma.venueReview.findUnique({
              where: { id: item.contentId },
              include: {
                user: { select: { name: true, username: true, image: true } },
                venue: { select: { name: true } },
              },
            });
            break;
          case "Promo":
            content = await prisma.promo.findUnique({
              where: { id: item.contentId },
              include: {
                venue: { select: { name: true } },
              },
            });
            break;
        }

        return {
          ...item,
          content,
        };
      })
    );

    return NextResponse.json({
      items: itemsWithContent,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[Moderation] GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch moderation queue" },
      { status: 500 }
    );
  }
}

// PATCH - Update moderation item
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user || !["ADMIN", "MARKETING"].includes((session.user as any).role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { itemIds, action, moderatorNote } = body;

    if (!itemIds || !Array.isArray(itemIds) || itemIds.length === 0) {
      return NextResponse.json(
        { error: "itemIds array is required" },
        { status: 400 }
      );
    }

    if (!["approve", "reject", "needs_review"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action" },
        { status: 400 }
      );
    }

    const userId = session.user.id;
    let newStatus: "APPROVED" | "REJECTED" | "NEEDS_REVIEW" | "PENDING" = "PENDING";

    switch (action) {
      case "approve":
        newStatus = "APPROVED";
        break;
      case "reject":
        newStatus = "REJECTED";
        break;
      case "needs_review":
        newStatus = "NEEDS_REVIEW";
        break;
      default:
        newStatus = "PENDING";
    }

    // Update moderation items
    await prisma.moderationQueue.updateMany({
      where: { id: { in: itemIds } },
      data: {
        status: newStatus,
        moderatedBy: userId,
        moderatedAt: new Date(),
        moderatorNote,
      },
    });

    // If approved, also update the content status
    if (newStatus === "APPROVED") {
      const items = await prisma.moderationQueue.findMany({
        where: { id: { in: itemIds } },
        select: { contentType: true, contentId: true },
      });

      for (const item of items) {
        if (item.contentType === "VenueReview") {
          await prisma.venueReview.update({
            where: { id: item.contentId },
            data: { isHidden: false, isVerified: true },
          });
        } else if (item.contentType === "Promo") {
          await prisma.promo.update({
            where: { id: item.contentId },
            data: { isActive: true },
          });
        }
      }
    }

    return NextResponse.json({
      success: true,
      message: `${itemIds.length} items updated to ${newStatus}`,
    });
  } catch (error) {
    console.error("[Moderation] PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update moderation items" },
      { status: 500 }
    );
  }
}

// POST - Create a moderation queue item (when content is reported)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { type, contentType, contentId, contentUrl, reason } = body;

    if (!type || !contentType || !contentId) {
      return NextResponse.json(
        { error: "type, contentType, and contentId are required" },
        { status: 400 }
      );
    }

    // Check if already in queue
    const existing = await prisma.moderationQueue.findFirst({
      where: {
        contentType,
        contentId,
        status: { in: ["PENDING", "NEEDS_REVIEW"] },
      },
    });

    if (existing) {
      // Increment report count
      await prisma.moderationQueue.update({
        where: { id: existing.id },
        data: {
          reportCount: existing.reportCount + 1,
          priority: existing.reportCount + 1,
          reason: reason || existing.reason,
          reportedBy: session.user.id,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Report added to existing queue item",
      });
    }

    // Create new queue item
    const queueItem = await prisma.moderationQueue.create({
      data: {
        type,
        contentType,
        contentId,
        contentUrl,
        reason,
        reportedBy: session.user.id,
        priority: type === "REVIEW_REPORT" ? 1 : 0,
      },
    });

    return NextResponse.json({
      success: true,
      queueItem,
    });
  } catch (error) {
    console.error("[Moderation] POST error:", error);
    return NextResponse.json(
      { error: "Failed to create moderation item" },
      { status: 500 }
    );
  }
}
