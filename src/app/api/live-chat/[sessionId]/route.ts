import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// GET - Fetch chat messages for a session
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;

    // Fetch comments for this live session
    const comments = await prisma.liveComment.findMany({
      where: {
        sessionId,
        isHidden: false,
        isDeleted: false,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      take: 50,
    });

    return NextResponse.json({
      messages: comments.map((c) => ({
        id: c.id,
        userId: c.userId,
        userName: c.user.name || c.user.username || "Anonymous",
        userImage: c.user.image,
        content: c.content,
        createdAt: c.createdAt,
      })),
    });
  } catch (error) {
    console.error("[Live Chat] Error fetching messages:", error);
    return NextResponse.json(
      { error: "Failed to fetch messages" },
      { status: 500 }
    );
  }
}

// POST - Send a new message
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  try {
    const { sessionId } = await params;
    const { content, userId } = await request.json();

    if (!content?.trim()) {
      return NextResponse.json(
        { error: "Message content is required" },
        { status: 400 }
      );
    }

    // For demo, use a default user if not provided
    const userIdToUse = userId || "demo-user-id";

    // Create the comment
    const comment = await prisma.liveComment.create({
      data: {
        sessionId,
        userId: userIdToUse,
        content: content.trim(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            username: true,
            image: true,
          },
        },
      },
    });

    // Return the created message
    return NextResponse.json({
      message: {
        id: comment.id,
        userId: comment.userId,
        userName: comment.user.name || comment.user.username || "Anonymous",
        userImage: comment.user.image,
        content: comment.content,
        createdAt: comment.createdAt,
      },
    });
  } catch (error) {
    console.error("[Live Chat] Error sending message:", error);
    return NextResponse.json(
      { error: "Failed to send message" },
      { status: 500 }
    );
  }
}
