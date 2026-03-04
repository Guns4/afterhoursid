import { NextRequest } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";

/**
 * Server-Sent Events (SSE) for Real-time Notifications
 * 
 * This endpoint keeps a connection open and sends events when:
 * - New notifications are created
 * - User receives a booking confirmation
 * - User receives a review reply
 * - New promo from followed venue
 */

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const userId = session.user.id;

  // Create a readable stream for SSE
  const stream = new ReadableStream({
    async start(controller) {
      // Send initial connection message
      controller.enqueue(
        new TextEncoder().encode(`event: connected\ndata: ${JSON.stringify({ userId })}\n\n`)
      );

      // Keep connection alive with heartbeat every 30 seconds
      const heartbeatInterval = setInterval(() => {
        try {
          controller.enqueue(new TextEncoder().encode(": heartbeat\n\n"));
        } catch {
          // Controller is closed
          clearInterval(heartbeatInterval);
        }
      }, 30000);

      // In a production environment, you would:
      // 1. Subscribe to a Redis channel for this user
      // 2. Or use Pusher/Ably for WebSocket connections
      // 3. Or use Server-Sent Events with Redis Pub/Sub

      // For now, we'll use a simple polling mechanism from the client
      // and just keep the connection alive
      
      // Clean up on close
      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeatInterval);
        try {
          controller.close();
        } catch {
          // Already closed
        }
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      "Connection": "keep-alive",
      "X-Accel-Buffering": "no", // Disable nginx buffering
    },
  });
}

// POST - Simulate a notification (for testing)
export async function POST(request: NextRequest) {
  const session = await auth();

  if (!session?.user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const body = await request.json();
  const { type, title, message } = body;

  // In production, this would publish to Redis/Pusher
  // For now, we'll just acknowledge the request
  
  return Response.json({
    success: true,
    message: "Notification simulated. In production, this would broadcast to the user.",
  });
}
