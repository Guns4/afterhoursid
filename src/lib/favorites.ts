import prisma from "@/lib/prisma";

/**
 * Favorites Service
 * Manages user favorites (favorited venues)
 */

export async function addFavorite(userId: string, venueId: string) {
  return prisma.favorite.upsert({
    where: {
      userId_venueId: {
        userId,
        venueId,
      },
    },
    create: {
      userId,
      venueId,
    },
    update: {},
  });
}

export async function removeFavorite(userId: string, venueId: string) {
  return prisma.favorite.delete({
    where: {
      userId_venueId: {
        userId,
        venueId,
      },
    },
  });
}

export async function isFavorited(userId: string, venueId: string) {
  const favorite = await prisma.favorite.findUnique({
    where: {
      userId_venueId: {
        userId,
        venueId,
      },
    },
  });
  return !!favorite;
}

export async function getUserFavorites(userId: string) {
  return prisma.favorite.findMany({
    where: { userId },
    include: {
      venue: true,
    },
    orderBy: { createdAt: "desc" },
  });
}

export async function getVenueFollowers(venueId: string) {
  return prisma.favorite.findMany({
    where: { venueId },
    select: { userId: true },
  });
}

/**
 * Broadcast a promo notification to all followers of a venue
 */
export async function broadcastPromoToFollowers(
  venueId: string,
  promoId: string,
  promoTitle: string,
  venueName: string
) {
  // Get all followers
  const followers = await prisma.favorite.findMany({
    where: { venueId },
    select: { userId: true },
  });

  if (followers.length === 0) {
    return { notified: 0 };
  }

  // Create notifications for each follower
  const notifications = followers.map((follower) => ({
    userId: follower.userId,
    type: "NEW_PROMO" as const,
    title: "Promo Baru dari Venue Favorite!",
    message: `${venueName} punya promo baru: ${promoTitle}. Jangan sampai kelewatan!`,
    data: {
      venueName,
      promoTitle,
      promoId,
    },
    referenceId: promoId,
    referenceType: "promo",
  }));

  // Batch create notifications
  await prisma.notification.createMany({
    data: notifications,
  });

  return { notified: followers.length };
}
