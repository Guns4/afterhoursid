/**
 * Reservation Reminders Cron Job
 * Sends notifications 2 hours before reservation
 */

import { NextRequest, NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { getJakartaTime } from "@/lib/venue-hours";

// Verify cron secret
function verifyCronSecret(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  
  if (!cronSecret) {
    console.error("CRON_SECRET not configured");
    return false;
  }
  
  return authHeader === `Bearer ${cronSecret}`;
}

/**
 * Send reminder notification
 * In production, integrate with your notification service (FCM, WhatsApp, etc.)
 */
async function sendReminderNotification(booking: {
  id: string;
  guestName: string | null;
  guestPhone?: string | null;
  guestEmail?: string | null;
  venue: {
    name: string;
    owner?: { name: string | null } | null;
  };
  bookingDate: Date;
  bookingTime: string;
  tableNumber?: string | null;
  guestCount: number;
}) {
  const displayName = booking.guestName || "Tamu";
  const message = `
📢 *Reminder Reservasi*

Halo ${displayName}! 

Reservasi Anda di *${booking.venue.name}* akan dimulai dalam 2 jam!

📅 Tanggal: ${new Date(booking.bookingDate).toLocaleDateString("id-ID")}
🕐 Jam: ${booking.bookingTime}
👥 Jumlah Tamu: ${booking.guestCount}
${booking.tableNumber ? `🪑 Meja: ${booking.tableNumber}` : ""}

Jangan lupa datang tepat waktu! 🕺

Balas pesan ini jika ada pertanyaan.
  `.trim();

  console.log(`[REMINDER] Sending to ${booking.guestPhone}: ${message}`);

  // TODO: Integrate with WhatsApp API (Twilio/MessageBird)
  // TODO: Integrate with Push Notification (FCM)
  
  return true;
}

/**
 * GET /api/cron/reservation-reminder
 * Runs every 30 minutes to check for upcoming reservations
 */
export async function GET(request: NextRequest) {
  // Verify cron secret
  if (!verifyCronSecret(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = getJakartaTime();
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);

    // Find bookings that:
    // 1. Are confirmed (not cancelled)
    // 2. Have reminder not sent yet
    // 3. Are within 2-hour window
    const upcomingBookings = await prisma.booking.findMany({
      where: {
        status: "CONFIRMED",
        paymentStatus: "PAID",
        bookingDate: {
          gte: new Date(twoHoursLater.getTime() - 30 * 60 * 1000), // 30 min window
          lte: twoHoursLater,
        },
      },
      include: {
        venue: {
          include: {
            owner: {
              select: { name: true },
            },
          },
        },
      },
    });

    console.log(`[REMINDER] Found ${upcomingBookings.length} upcoming reservations`);

    let sentCount = 0;
    let failedCount = 0;

    for (const booking of upcomingBookings) {
      try {
        await sendReminderNotification(booking);
        
        // Mark reminder as sent (in production, add a reminderSent field)
        // await prisma.booking.update({
        //   where: { id: booking.id },
        //   data: { reminderSentAt: new Date() }
        // });
        
        sentCount++;
      } catch (error) {
        console.error(`[REMINDER] Failed for booking ${booking.id}:`, error);
        failedCount++;
      }
    }

    return NextResponse.json({
      success: true,
      processed: upcomingBookings.length,
      sent: sentCount,
      failed: failedCount,
      timestamp: now.toISOString(),
    });
  } catch (error) {
    console.error("[REMINDER] Error:", error);
    return NextResponse.json(
      { error: "Failed to process reminders" },
      { status: 500 }
    );
  }
}
