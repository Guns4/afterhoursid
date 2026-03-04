/**
 * My Nightlife Page
 * User's visit and booking history
 */

import { Metadata } from "next";
import { auth } from "@/auth";
import { redirect } from "next/navigation";
import prisma from "@/lib/prisma";
import MyNightlifeClient from "./MyNightlifeClient";

export const metadata: Metadata = {
  title: "My Nightlife | AfterNightID",
  description: "Riwayat kunjungan dan reservasi venue Anda",
};

/**
 * Server component - fetch user data
 */
export default async function MyNightlifePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/api/auth/signin");
  }

  // Get user bookings
  const bookings = await prisma.booking.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      venue: {
        select: {
          id: true,
          name: true,
          coverImage: true,
          address: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 50,
  });

  // Get user XP/level info
  const userLevel = await prisma.userLevel.findUnique({
    where: {
      userId: session.user.id,
    },
  });

  // Get user's check-in history (from XP history)
  const checkInHistory = await prisma.xPHistory.findMany({
    where: {
      userId: session.user.id,
      eventType: "CHECK_IN",
    },
    include: {
      venue: {
        select: {
          name: true,
          coverImage: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 20,
  });

  // Get user's reviews
  const reviews = await prisma.venueReview.findMany({
    where: {
      userId: session.user.id,
    },
    include: {
      venue: {
        select: {
          id: true,
          name: true,
          coverImage: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 10,
  });

  // Transform data for client
  const clientData = {
    bookings: bookings.map((b) => ({
      id: b.id,
      venueName: b.venue.name,
      venueImage: b.venue.coverImage,
      venueCity: b.venue.address || "",
      tableType: b.tableType,
      tableNumber: b.tableNumber,
      guestCount: b.guestCount,
      bookingDate: b.bookingDate.toISOString(),
      bookingTime: b.bookingTime,
      status: b.status,
      confirmationCode: b.confirmationCode,
      createdAt: b.createdAt.toISOString(),
    })),
    checkIns: checkInHistory.map((c) => ({
      id: c.id,
      venueName: c.venue?.name || "Unknown",
      venueImage: c.venue?.coverImage || null,
      xpEarned: c.xpAmount,
      createdAt: c.createdAt.toISOString(),
    })),
    reviews: reviews.map((r) => ({
      id: r.id,
      venueName: r.venue.name,
      venueImage: r.venue.coverImage,
      rating: r.rating,
      comment: r.comment,
      isVerified: r.isVerified,
      createdAt: r.createdAt.toISOString(),
    })),
    stats: {
      totalBookings: bookings.length,
      totalCheckIns: checkInHistory.length,
      totalReviews: reviews.length,
      totalXP: userLevel?.totalXP || 0,
      level: userLevel?.level || 1,
    },
  };

  return <MyNightlifeClient data={clientData} />;
}
