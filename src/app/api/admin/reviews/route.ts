import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { aggregateVenueRating } from "@/lib/rating-aggregator";

// GET - Fetch reviews for moderation with filters
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    // Check if user is admin or marketing
    if (!session?.user || !["ADMIN", "MARKETING"].includes((session.user as any).role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") || "pending"; // pending, approved, hidden, all
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const venueId = searchParams.get("venueId");
    const rating = searchParams.get("rating");
    const sortBy = searchParams.get("sortBy") || "createdAt"; // createdAt, rating, reportedCount
    const sortOrder = searchParams.get("sortOrder") || "desc";

    // Build filters
    const where: Record<string, unknown> = {};
    
    if (status === "pending") {
      where.isHidden = false;
      where.reportedCount = { lt: 3 }; // Not flagged for removal
    } else if (status === "approved") {
      where.isHidden = false;
      where.reportedCount = { lt: 3 };
    } else if (status === "hidden") {
      where.isHidden = true;
    } else if (status !== "all") {
      where.isHidden = status === "hidden";
    }

    if (venueId) {
      where.venueId = venueId;
    }

    if (rating) {
      where.rating = parseInt(rating);
    }

    // Get total count
    const total = await prisma.venueReview.count({ where });

    // Fetch reviews with user and venue data
    const reviews = await prisma.venueReview.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
        venue: {
          select: {
            id: true,
            name: true,
            ownerId: true,
          },
        },
      },
      orderBy: {
        [sortBy]: sortOrder,
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      reviews,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[ReviewModeration] GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch reviews" },
      { status: 500 }
    );
  }
}

// PATCH - Update review status (approve, hide, delete)
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    
    // Check if user is admin or marketing
    if (!session?.user || !["ADMIN", "MARKETING"].includes((session.user as any).role)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { reviewIds, action } = body;

    if (!reviewIds || !Array.isArray(reviewIds) || reviewIds.length === 0) {
      return NextResponse.json(
        { error: "reviewIds array is required" },
        { status: 400 }
      );
    }

    if (!["approve", "hide", "unhide", "delete", "markElite"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action" },
        { status: 400 }
      );
    }

    const results = {
      success: 0,
      failed: 0,
      errors: [] as string[],
    };

    for (const reviewId of reviewIds) {
      try {
        const review = await prisma.venueReview.findUnique({
          where: { id: reviewId },
          select: { venueId: true, isHidden: true },
        });

        if (!review) {
          results.failed++;
          results.errors.push(`Review ${reviewId} not found`);
          continue;
        }

        let updateData: Record<string, unknown> = {};

        switch (action) {
          case "approve": {
            // Auto-generate sentiment emoji based on rating
            const fullReview = await prisma.venueReview.findUnique({
              where: { id: reviewId },
              select: { rating: true },
            });
            
            const sentimentEmoji = fullReview
              ? fullReview.rating >= 4
                ? "😊"
                : fullReview.rating >= 3
                ? "😐"
                : "😞"
              : "😐";

            updateData = {
              isHidden: false,
              isVerified: true,
              sentimentEmoji,
            };
            break;
          }

          case "hide":
            updateData = { isHidden: true };
            break;

          case "unhide":
            updateData = { isHidden: false };
            break;

          case "markElite":
            updateData = { isElite: true };
            break;

          case "delete": {
            // Hard delete - only for admin
            if ((session.user as any).role !== "ADMIN") {
              results.failed++;
              results.errors.push(`Only admins can delete reviews`);
              continue;
            }
            await prisma.venueReview.delete({
              where: { id: reviewId },
            });
            
            // Re-aggregate rating after deletion
            if (review.venueId) {
              await aggregateVenueRating(review.venueId);
            }
            results.success++;
            continue;
          }
        }

        // Update the review
        if (Object.keys(updateData).length > 0) {
          await prisma.venueReview.update({
            where: { id: reviewId },
            data: updateData,
          });

          // If approving, re-aggregate rating
          if (action === "approve" && review.venueId) {
            await aggregateVenueRating(review.venueId);
          }
        }

        results.success++;
      } catch (error) {
        results.failed++;
        results.errors.push(`Failed to process review ${reviewId}`);
        console.error(`[ReviewModeration] Error processing ${reviewId}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      results,
    });
  } catch (error) {
    console.error("[ReviewModeration] PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update reviews" },
      { status: 500 }
    );
  }
}

// POST - Report a review (from users)
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { reviewId, reason } = body;

    if (!reviewId || !reason) {
      return NextResponse.json(
        { error: "reviewId and reason are required" },
        { status: 400 }
      );
    }

    const review = await prisma.venueReview.findUnique({
      where: { id: reviewId },
      select: { userId: true, reportedCount: true },
    });

    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    // Can't report own review
    if (review.userId === session.user.id) {
      return NextResponse.json(
        { error: "Cannot report your own review" },
        { status: 400 }
      );
    }

    // Increment report count
    await prisma.venueReview.update({
      where: { id: reviewId },
      data: {
        reportedCount: review.reportedCount + 1,
      },
    });

    // Auto-hide if reported 3+ times
    if (review.reportedCount + 1 >= 3) {
      await prisma.venueReview.update({
        where: { id: reviewId },
        data: { isHidden: true },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Report submitted successfully",
    });
  } catch (error) {
    console.error("[ReviewModeration] POST error:", error);
    return NextResponse.json(
      { error: "Failed to report review" },
      { status: 500 }
    );
  }
}
