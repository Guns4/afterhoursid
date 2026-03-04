import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

// POST - Owner replies to a review
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Only venue owners can reply
    if ((session.user as any).role !== "OWNER" && (session.user as any).role !== "ADMIN") {
      return NextResponse.json(
        { error: "Only venue owners can reply to reviews" },
        { status: 403 }
      );
    }

    const body = await request.json();
    const { reviewId, reply } = body;

    if (!reviewId || !reply) {
      return NextResponse.json(
        { error: "reviewId and reply are required" },
        { status: 400 }
      );
    }

    // Get the review and verify ownership
    const review = await prisma.venueReview.findUnique({
      where: { id: reviewId },
      include: {
        venue: {
          select: { ownerId: true, name: true },
        },
      },
    });

    if (!review) {
      return NextResponse.json({ error: "Review not found" }, { status: 404 });
    }

    // Verify the owner owns this venue
    if (review.venue.ownerId !== session.user.id && (session.user as any).role !== "ADMIN") {
      return NextResponse.json(
        { error: "You can only reply to reviews of your own venues" },
        { status: 403 }
      );
    }

    // Update the review with reply
    const updatedReview = await prisma.venueReview.update({
      where: { id: reviewId },
      data: {
        comment: reply, // In a real app, you'd want a separate reply field
      },
    });

    // Create notification for the user who wrote the review
    await prisma.notification.create({
      data: {
        userId: review.userId,
        type: "REPLY_TO_REVIEW",
        title: "Venue Owner Responded",
        message: `${review.venue.name} membalas review Anda: "${reply}"`,
        data: {
          venueName: review.venue.name,
          reply,
          reviewId,
        },
        referenceId: reviewId,
        referenceType: "review",
      },
    });

    return NextResponse.json({
      success: true,
      review: updatedReview,
    });
  } catch (error) {
    console.error("[ReviewReply] POST error:", error);
    return NextResponse.json(
      { error: "Failed to post reply" },
      { status: 500 }
    );
  }
}
