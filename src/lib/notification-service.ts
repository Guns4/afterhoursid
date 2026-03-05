import prisma from "@/lib/prisma";

/**
 * Notification Service
 * Handles creating and managing notifications
 */

type NotificationTypeEnum = "BOOKING_CONFIRMED" | "BOOKING_SETTLED" | "REVIEW_APPROVED" | "NEW_PROMO" | "REPLY_TO_REVIEW" | "SYSTEM";

interface CreateNotificationParams {
  userId: string;
  type: NotificationTypeEnum;
  title: string;
  message: string;
  data?: Record<string, unknown> | null;
  referenceId?: string | null;
  referenceType?: string | null;
}

export async function createNotification(params: CreateNotificationParams) {
  const { userId, type, title, message, data, referenceId, referenceType } = params;

  const notification = await prisma.notification.create({
    data: {
      userId,
      type,
      title,
      message,
      data: data as any || undefined,
      referenceId: referenceId || undefined,
      referenceType: referenceType || undefined,
    },
  });

  return notification;
}

/**
 * Send notification to multiple users (bulk)
 */
export async function createBulkNotifications(
  notifications: CreateNotificationParams[]
) {
  const data = notifications.map((n) => ({
    userId: n.userId,
    type: n.type,
    title: n.title,
    message: n.message,
    data: n.data as any || undefined,
    referenceId: n.referenceId || undefined,
    referenceType: n.referenceType || undefined,
  }));

  const results = await prisma.notification.createMany({
    data,
  });

  return results;
}

/**
 * Notify venue owner about new review
 */
export async function notifyReviewApproved(
  venueOwnerId: string,
  venueName: string,
  rating: number,
  reviewId: string
) {
  return createNotification({
    userId: venueOwnerId,
    type: "REVIEW_APPROVED",
    title: "Review Baru Disetujui",
    message: `Review dengan rating ${rating} bintang untuk ${venueName} telah disetujui dan dipublikasikan.`,
    data: { venueName, rating, reviewId },
    referenceId: reviewId,
    referenceType: "review",
  });
}

/**
 * Notify user about booking confirmation
 */
export async function notifyBookingConfirmed(
  userId: string,
  venueName: string,
  bookingDate: string,
  bookingId: string
) {
  return createNotification({
    userId,
    type: "BOOKING_CONFIRMED",
    title: "Booking Dikonfirmasi",
    message: `Booking Anda di ${venueName} untuk tanggal ${bookingDate} telah dikonfirmasi.`,
    data: { venueName, bookingDate, bookingId },
    referenceId: bookingId,
    referenceType: "booking",
  });
}

/**
 * Notify user about booking settlement/payment success
 */
export async function notifyBookingSettled(
  userId: string,
  venueName: string,
  amount: number,
  bookingId: string
) {
  return createNotification({
    userId,
    type: "BOOKING_SETTLED",
    title: "Pembayaran Berhasil",
    message: `Pembayaran sebesar Rp ${amount.toLocaleString("id-ID")} untuk booking di ${venueName} telah berhasil.`,
    data: { venueName, amount, bookingId },
    referenceId: bookingId,
    referenceType: "booking",
  });
}

/**
 * Notify user about new promo from followed venue
 */
export async function notifyNewPromo(
  userId: string,
  venueName: string,
  promoTitle: string,
  promoId: string
) {
  return createNotification({
    userId,
    type: "NEW_PROMO",
    title: "Promo Baru dari Venue Favorite!",
    message: `${venueName} punya promo baru: ${promoTitle}. Jangan sampai kelewatan!`,
    data: { venueName, promoTitle, promoId },
    referenceId: promoId,
    referenceType: "promo",
  });
}

/**
 * Notify user about reply to their review
 */
export async function notifyReplyToReview(
  userId: string,
  venueName: string,
  replyMessage: string,
  reviewId: string
) {
  return createNotification({
    userId,
    type: "REPLY_TO_REVIEW",
    title: "Balasan dari Venue",
    message: `${venueName} membalas review Anda: "${replyMessage}"`,
    data: { venueName, replyMessage, reviewId },
    referenceId: reviewId,
    referenceType: "review",
  });
}

/**
 * System notification (general)
 */
export async function notifySystem(
  userId: string,
  title: string,
  message: string,
  data?: Record<string, unknown>
) {
  return createNotification({
    userId,
    type: "SYSTEM",
    title,
    message,
    data: data as any || undefined,
  });
}
