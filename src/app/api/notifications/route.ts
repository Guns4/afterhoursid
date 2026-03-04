import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";

// GET - Fetch notifications for the current user
export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");
    const unreadOnly = searchParams.get("unreadOnly") === "true";
    const type = searchParams.get("type"); // Filter by notification type

    const where: Record<string, unknown> = {
      userId: session.user.id,
    };

    if (unreadOnly) {
      where.isRead = false;
    }

    if (type) {
      where.type = type;
    }

    // Get total count
    const total = await prisma.notification.count({ where });
    const unreadCount = await prisma.notification.count({
      where: {
        userId: session.user.id,
        isRead: false,
      },
    });

    // Fetch notifications
    const notifications = await prisma.notification.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      skip: (page - 1) * limit,
      take: limit,
    });

    return NextResponse.json({
      notifications,
      unreadCount,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("[Notifications] GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

// PATCH - Mark notifications as read
export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { notificationIds, action } = body;

    if (!notificationIds || !Array.isArray(notificationIds)) {
      return NextResponse.json(
        { error: "notificationIds array is required" },
        { status: 400 }
      );
    }

    if (!["read", "unread", "archive"].includes(action)) {
      return NextResponse.json(
        { error: "Invalid action. Use: read, unread, or archive" },
        { status: 400 }
      );
    }

    const userId = session.user.id;

    switch (action) {
      case "read":
        await prisma.notification.updateMany({
          where: {
            id: { in: notificationIds },
            userId,
          },
          data: {
            isRead: true,
            readAt: new Date(),
          },
        });
        break;

      case "unread":
        await prisma.notification.updateMany({
          where: {
            id: { in: notificationIds },
            userId,
          },
          data: {
            isRead: false,
            readAt: null,
          },
        });
        break;

      case "archive":
        await prisma.notification.updateMany({
          where: {
            id: { in: notificationIds },
            userId,
          },
          data: {
            isArchived: true,
          },
        });
        break;
    }

    return NextResponse.json({
      success: true,
      message: `Notifications ${action} successfully`,
    });
  } catch (error) {
    console.error("[Notifications] PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update notifications" },
      { status: 500 }
    );
  }
}

// POST - Mark all as read
export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { action } = body;

    if (action === "markAllRead") {
      await prisma.notification.updateMany({
        where: {
          userId: session.user.id,
          isRead: false,
        },
        data: {
          isRead: true,
          readAt: new Date(),
        },
      });

      return NextResponse.json({
        success: true,
        message: "All notifications marked as read",
      });
    }

    if (action === "clearArchived") {
      await prisma.notification.deleteMany({
        where: {
          userId: session.user.id,
          isArchived: true,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Archived notifications cleared",
      });
    }

    return NextResponse.json(
      { error: "Invalid action" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[Notifications] POST error:", error);
    return NextResponse.json(
      { error: "Failed to process action" },
      { status: 500 }
    );
  }
}

// DELETE - Delete notifications
export async function DELETE(request: NextRequest) {
  try {
    const session = await auth();
    
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const notificationId = searchParams.get("id");
    const clearAll = searchParams.get("clearAll") === "true";

    if (clearAll) {
      // Delete all non-archived notifications
      await prisma.notification.deleteMany({
        where: {
          userId: session.user.id,
          isArchived: false,
        },
      });

      return NextResponse.json({
        success: true,
        message: "All notifications cleared",
      });
    }

    if (notificationId) {
      await prisma.notification.delete({
        where: {
          id: notificationId,
          userId: session.user.id,
        },
      });

      return NextResponse.json({
        success: true,
        message: "Notification deleted",
      });
    }

    return NextResponse.json(
      { error: "Notification ID required" },
      { status: 400 }
    );
  } catch (error) {
    console.error("[Notifications] DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete notification" },
      { status: 500 }
    );
  }
}
