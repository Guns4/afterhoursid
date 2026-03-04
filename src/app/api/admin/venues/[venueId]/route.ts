import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// POST - Approve venue
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ venueId: string }> }
) {
  try {
    const { venueId } = await params;
    const body = await request.json();
    const { action } = body;

    // In production, check admin role from session
    // const session = await getServerSession(authOptions);
    // if (session?.user?.role !== 'ADMIN') {
    //   return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    // }

    if (action === "approve") {
      const venue = await prisma.venue.update({
        where: { id: venueId },
        data: { isVerified: true },
      });
      return NextResponse.json({ success: true, venue });
    }

    if (action === "reject") {
      await prisma.venue.delete({
        where: { id: venueId },
      });
      return NextResponse.json({ success: true });
    }

    if (action === "tier") {
      const { tier } = body;
      const venue = await prisma.venue.update({
        where: { id: venueId },
        data: { tier },
      });
      return NextResponse.json({ success: true, venue });
    }

    return NextResponse.json({ error: "Invalid action" }, { status: 400 });
  } catch (error) {
    console.error("[Admin] Error updating venue:", error);
    return NextResponse.json(
      { error: "Failed to update venue" },
      { status: 500 }
    );
  }
}
