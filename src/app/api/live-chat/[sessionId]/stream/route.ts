import { NextRequest } from "next/server";

// In-memory store for active connections (for demo)
// In production, use Redis or similar
const clients = new Map<string, Set<ReadableStreamDefaultController>>();

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;

  const stream = new ReadableStream({
    start(controller) {
      // Add client to the session's client list
      if (!clients.has(sessionId)) {
        clients.set(sessionId, new Set());
      }
      const sessionClients = clients.get(sessionId)!;
      sessionClients.add(controller);

      // Send initial connection message
      const encoder = new TextEncoder();
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: "connected" })}\n\n`)
      );

      // Keep connection alive with heartbeat
      const heartbeat = setInterval(() => {
        try {
          controller.enqueue(
            encoder.encode(`: heartbeat\n\n`)
          );
        } catch {
          clearInterval(heartbeat);
        }
      }, 30000);

      // Cleanup on close
      request.signal.addEventListener("abort", () => {
        clearInterval(heartbeat);
        sessionClients.delete(controller);
        try {
          controller.close();
        } catch {}
      });
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

// POST - Broadcast a new message to all connected clients
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const { sessionId } = await params;
  const { message } = await request.json();

  const sessionClients = clients.get(sessionId);
  if (!sessionClients) {
    return new Response(JSON.stringify({ error: "No clients connected" }), {
      status: 404,
    });
  }

  const encoder = new TextEncoder();
  const data = `data: ${JSON.stringify(message)}\n\n`;

  // Broadcast to all connected clients
  for (const controller of sessionClients) {
    try {
      controller.enqueue(encoder.encode(data));
    } catch {
      // Client disconnected, remove it
      sessionClients.delete(controller);
    }
  }

  return new Response(JSON.stringify({ success: true }), {
    status: 200,
  });
}
