/**
 * Checkout API Route
 * Creates Midtrans/Xendit payment transactions
 */

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import prisma from "@/lib/prisma";
import { z } from "zod";

// Validation schema for checkout
const checkoutSchema = z.object({
  venueId: z.string().min(1, "Venue ID is required"),
  tableType: z.enum(["REGULAR", "VIP", "CABIN", "BOOTH"]).default("REGULAR"),
  tableNumber: z.string().optional(),
  guestCount: z.number().int().min(1).max(20).default(1),
  bookingDate: z.string().transform((val) => new Date(val)),
  bookingTime: z.string().regex(/^\d{2}:\d{2}$/, "Invalid time format (HH:MM)"),
  duration: z.number().int().min(1).max(8).default(3),
  guestName: z.string().optional(),
  guestPhone: z.string().optional(),
  guestEmail: z.string().email().optional(),
  notes: z.string().optional(),
});

// Midtrans Configuration
const MIDTRANS_CONFIG = {
  serverKey: process.env.MIDTRANS_SERVER_KEY,
  clientKey: process.env.MIDTRANS_CLIENT_KEY,
  isProduction: process.env.MIDTRANS_ENVIRONMENT === "production",
  baseUrl: process.env.MIDTRANS_ENVIRONMENT === "production"
    ? "https://api.midtrans.com"
    : "https://api.sandbox.midtrans.com",
};

/**
 * Generate unique order ID
 */
function generateOrderId(prefix: string = "BOOK"): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `${prefix}-${timestamp}-${random}`;
}

/**
 * Calculate booking price based on table type
 */
async function calculateBookingPrice(
  venueId: string,
  tableType: string,
  guestCount: number
): Promise<number> {
  // Get table inventory for pricing
  const table = await prisma.tableInventory.findFirst({
    where: {
      venueId,
      tableType: tableType as any,
      isActive: true,
    },
  });

  if (table) {
    // Check if weekend
    const isWeekend = [0, 6].includes(new Date().getDay());
    const basePrice = isWeekend && table.weekendPrice
      ? table.weekendPrice
      : table.basePrice;

    // Add per-person charge for additional guests beyond table capacity
    if (guestCount > table.capacity) {
      const extraGuests = guestCount - table.capacity;
      return basePrice + (extraGuests * 50000); // 50k per extra guest
    }

    return basePrice;
  }

  // Default pricing if no table inventory
  const defaultPrices: Record<string, number> = {
    REGULAR: 150000,
    VIP: 500000,
    CABIN: 750000,
    BOOTH: 1000000,
  };

  return defaultPrices[tableType] || defaultPrices.REGULAR;
}

/**
 * Create Midtrans Snap Token
 */
async function createMidtransTransaction(params: {
  orderId: string;
  amount: number;
  customerName: string;
  customerEmail?: string;
  customerPhone?: string;
  venueName: string;
}) {
  const { orderId, amount, customerName, customerEmail, customerPhone, venueName } = params;

  const response = await fetch(`${MIDTRANS_CONFIG.baseUrl}/v2/snap/token`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Basic ${Buffer.from(`${MIDTRANS_CONFIG.serverKey}:`).toString("base64")}`,
    },
    body: JSON.stringify({
      transaction_details: {
        order_id: orderId,
        gross_amount: amount,
      },
      customer_details: {
        first_name: customerName,
        email: customerEmail || "",
        phone: customerPhone || "",
      },
      item_details: [
        {
          id: "BOOKING",
          name: `Reservation at ${venueName}`,
          price: amount,
          quantity: 1,
        },
      ],
      custom_fields: {
        venue_name: venueName,
      },
    }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.status_message || "Failed to create transaction");
  }

  return data;
}

/**
 * POST /api/checkout
 * Create a new booking and initiate payment
 */
export async function POST(req: NextRequest) {
  try {
    // Get authenticated user
    const session = await auth();
    
    let userId: string | undefined;
    let userEmail: string | undefined;
    
    if (session?.user) {
      userId = session.user.id;
      userEmail = session.user.email || undefined;
    }

    // Parse request body
    const body = await req.json();
    const validatedData = checkoutSchema.parse(body);

    // Get venue details
    const venue = await prisma.venue.findUnique({
      where: { id: validatedData.venueId },
      include: {
        owner: {
          select: {
            name: true,
          },
        },
      },
    });

    if (!venue) {
      return NextResponse.json(
        { error: "Venue not found" },
        { status: 404 }
      );
    }

    // Calculate price
    const totalPrice = await calculateBookingPrice(
      validatedData.venueId,
      validatedData.tableType,
      validatedData.guestCount
    );

    // Generate confirmation code
    const confirmationCode = `AN${Date.now().toString(36).toUpperCase()}`;

    // Create booking record
    const booking = await prisma.booking.create({
      data: {
        venueId: validatedData.venueId,
        userId,
        tableNumber: validatedData.tableNumber,
        tableType: validatedData.tableType,
        guestCount: validatedData.guestCount,
        bookingDate: validatedData.bookingDate,
        bookingTime: validatedData.bookingTime,
        duration: validatedData.duration,
        guestName: validatedData.guestName || session?.user?.name || "Guest",
        guestPhone: validatedData.guestPhone,
        guestEmail: validatedData.guestEmail || userEmail,
        notes: validatedData.notes,
        totalPrice,
        paymentStatus: "PENDING",
        confirmationCode,
        status: "PENDING",
      },
    });

    // Create Midtrans transaction
    const orderId = generateOrderId("BOOK");
    
    try {
      const midtransResult = await createMidtransTransaction({
        orderId,
        amount: totalPrice,
        customerName: validatedData.guestName || session?.user?.name || "Guest",
        customerEmail: validatedData.guestEmail || userEmail,
        customerPhone: validatedData.guestPhone,
        venueName: venue.name,
      });

      // Update booking with payment info
      await prisma.booking.update({
        where: { id: booking.id },
        data: {
          paymentId: orderId,
        },
      });

      return NextResponse.json({
        success: true,
        booking: {
          id: booking.id,
          confirmationCode: booking.confirmationCode,
          totalPrice: booking.totalPrice,
          bookingDate: booking.bookingDate,
          bookingTime: booking.bookingTime,
        },
        payment: {
          token: midtransResult.token,
          redirectUrl: midtransResult.redirect_url,
          orderId,
        },
      });
    } catch (paymentError: any) {
      // If payment fails, still return booking but mark as pending
      console.error("Payment error:", paymentError);
      
      return NextResponse.json({
        success: true,
        booking: {
          id: booking.id,
          confirmationCode: booking.confirmationCode,
          totalPrice: booking.totalPrice,
          bookingDate: booking.bookingDate,
          bookingTime: booking.bookingTime,
        },
        payment: null,
        error: "Booking created but payment initiation failed",
      });
    }
  } catch (error: any) {
    console.error("Checkout error:", error);

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.errors },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: error.message || "Failed to process checkout" },
      { status: 500 }
    );
  }
}

/**
 * GET /api/checkout
 * Get checkout status or available time slots
 */
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const venueId = searchParams.get("venueId");
  const date = searchParams.get("date");

  if (!venueId || !date) {
    return NextResponse.json(
      { error: "venueId and date are required" },
      { status: 400 }
    );
  }

  // Get venue table inventory
  const tables = await prisma.tableInventory.findMany({
    where: {
      venueId,
      isActive: true,
    },
    orderBy: {
      tableType: "asc",
    },
  });

  // Get existing bookings for the date
  const targetDate = new Date(date);
  const startOfDay = new Date(targetDate.setHours(0, 0, 0, 0));
  const endOfDay = new Date(targetDate.setHours(23, 59, 59, 999));

  const existingBookings = await prisma.booking.findMany({
    where: {
      venueId,
      bookingDate: {
        gte: startOfDay,
        lte: endOfDay,
      },
      status: {
        in: ["PENDING", "CONFIRMED"],
      },
    },
    select: {
      bookingTime: true,
      tableNumber: true,
    },
  });

  // Generate available time slots (e.g., 18:00 - 02:00)
  const timeSlots = [
    "18:00", "19:00", "20:00", "21:00", "22:00", "23:00", "00:00", "01:00"
  ];

  const availableSlots = timeSlots.map((time) => {
    const isBooked = existingBookings.some(
      (b) => b.bookingTime === time
    );
    
    return {
      time,
      available: !isBooked,
    };
  });

  return NextResponse.json({
    tables,
    availableSlots,
  });
}
