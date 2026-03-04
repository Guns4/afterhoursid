import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Helper to generate order ID
function generateOrderId(): string {
  return `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

// POST - Create a new booking
export async function POST(request: NextRequest) {
  try {
    const { venueId, date, time, tableType, guestCount, userId } = await request.json();

    // Validate required fields
    if (!venueId || !date || !time || !tableType) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Get venue to verify it exists
    const venue = await prisma.venue.findUnique({
      where: { id: venueId },
    });

    if (!venue) {
      return NextResponse.json(
        { error: "Venue not found" },
        { status: 404 }
      );
    }

    // Calculate price based on table type - use different key names
    const tablePrices: Record<string, number> = {
      regular: 150000,
      vip: 300000,
      vvip: 500000,
    };
    const amount = tablePrices[tableType] || 150000;

    // Generate order ID
    const orderId = generateOrderId();

    // For demo, simulate payment URL (in production, integrate with Midtrans)
    const paymentUrl = `https://app.sandbox.midtrans.com/snap/v2/vtweb/${orderId}`;

    // In production, create a transaction record
    // const transaction = await prisma.transaction.create({
    //   data: {
    //     userId: userId || "demo-user",
    //     orderId,
    //     amount,
    //     status: "PENDING",
    //     venueId,
    //   },
    // });

    return NextResponse.json({
      success: true,
      orderId,
      amount,
      paymentUrl,
      venueName: venue.name,
    });
  } catch (error) {
    console.error("[Booking] Error creating booking:", error);
    return NextResponse.json(
      { error: "Failed to create booking" },
      { status: 500 }
    );
  }
}
