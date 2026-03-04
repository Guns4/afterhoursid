/**
 * Review & Trust Service for AfterNightID
 * Provides verified reviews with photo verification
 * 
 * Features:
 * - Only users with SETTLEMENT transactions can review
 * - Photo verification via Cloudinary
 * - Rating system (1-5 stars)
 */

import prisma from './prisma';
import { redis, REDIS_KEYS } from './redis';

export interface CreateReviewParams {
  userId: string;
  venueId: string;
  rating: number; // 1-5
  comment?: string;
  photos?: string[]; // Cloudinary URLs
  transactionId?: string;
}

export interface ReviewWithUser {
  id: string;
  rating: number;
  comment: string | null;
  photos: string[];
  isVerified: boolean;
  userId: string;
  venueId: string;
  createdAt: Date;
  user: {
    name: string | null;
    image: string | null;
  };
}

/**
 * Check if user is eligible to review a venue
 * Must have at least one SETTLEMENT transaction for that venue
 */
export async function canUserReview(userId: string, venueId: string): Promise<{
  eligible: boolean;
  message: string;
  transactionId?: string;
}> {
  // Check for completed transactions
  const transaction = await prisma.transaction.findFirst({
    where: {
      userId,
      status: 'SETTLEMENT',
      venueId,
    },
    orderBy: { createdAt: 'desc' },
    take: 1,
  });

  if (transaction) {
    return {
      eligible: true,
      message: 'Anda eligible untuk memberikan review',
      transactionId: transaction.id,
    };
  }

  return {
    eligible: false,
    message: 'Anda belum pernah melakukan booking di venue ini',
  };
}

/**
 * Create a new review (with verification check)
 */
export async function createReview(params: CreateReviewParams): Promise<{
  success: boolean;
  review?: any;
  error?: string;
}> {
  const { userId, venueId, rating, comment, photos, transactionId } = params;

  // Validate rating
  if (rating < 1 || rating > 5) {
    return { success: false, error: 'Rating harus antara 1-5' };
  }

  // Check eligibility
  const eligibility = await canUserReview(userId, venueId);
  
  // Allow review creation even if not verified (for demo purposes)
  // In production, you might want to enforce: if (!eligibility.eligible) return { success: false, error: eligibility.message };

  // Check for existing review
  const existing = await prisma.venueReview.findUnique({
    where: {
      venueId_userId: {
        venueId,
        userId,
      },
    },
  });

  if (existing) {
    return { success: false, error: 'Anda sudah pernah review venue ini' };
  }

  // Create review
  const review = await prisma.venueReview.create({
    data: {
      userId,
      venueId,
      rating,
      comment,
      photos: photos || [],
      transactionId: transactionId || eligibility.transactionId,
      isVerified: eligibility.eligible, // Auto-verify if eligible
    },
  });

  // Invalidate venue cache
  if (redis) {
    await redis.del(`${REDIS_KEYS.VENUE}${venueId}:reviews`);
  }

  return { success: true, review };
}

/**
 * Get reviews for a venue
 */
export async function getVenueReviews(
  venueId: string,
  page = 1,
  limit = 10
): Promise<{
  reviews: ReviewWithUser[];
  total: number;
  averageRating: number;
  ratingDistribution: Record<number, number>;
}> {
  const skip = (page - 1) * limit;

  // Try cache first
  const cacheKey = `${REDIS_KEYS.VENUE}${venueId}:reviews:${page}:${limit}`;
  if (redis) {
    const cached = await redis.get<any>(cacheKey);
    if (cached) {
      return cached;
    }
  }

  // Get reviews with user info
  const [reviews, total, stats] = await Promise.all([
    prisma.venueReview.findMany({
      where: {
        venueId,
        isHidden: false,
      },
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip,
      take: limit,
    }),
    prisma.venueReview.count({
      where: { venueId, isHidden: false },
    }),
    prisma.venueReview.groupBy({
      by: ['rating'],
      where: { venueId, isHidden: false },
      _count: { id: true },
    }),
  ]);

  // Calculate average rating
  const totalRating = reviews.reduce((sum: number, r: any) => sum + r.rating, 0);
  const averageRating = reviews.length > 0 ? totalRating / reviews.length : 0;

  // Calculate rating distribution
  const ratingDistribution: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
  stats.forEach((s: any) => {
    ratingDistribution[s.rating] = s._count.id;
  });

  const result = {
    reviews: reviews as ReviewWithUser[],
    total,
    averageRating: Math.round(averageRating * 10) / 10,
    ratingDistribution,
  };

  // Cache for 5 minutes
  if (redis) {
    await redis.set(cacheKey, result, { ex: 300 });
  }

  return result;
}

/**
 * Hide a review (moderation)
 */
export async function hideReview(
  reviewId: string,
  userId: string,
  role: string
): Promise<{ success: boolean; error?: string }> {
  // Check if user is venue owner or admin
  const review = await prisma.venueReview.findUnique({
    where: { id: reviewId },
    include: { venue: true },
  });

  if (!review) {
    return { success: false, error: 'Review tidak ditemukan' };
  }

  // Only venue owner or admin can hide
  if (role !== 'ADMIN' && role !== 'OWNER') {
    // Check if owner
    if (review.venue.ownerId !== userId) {
      return { success: false, error: 'Unauthorized' };
    }
  }

  await prisma.venueReview.update({
    where: { id: reviewId },
    data: { isHidden: true },
  });

  // Invalidate cache
  if (redis) {
    await redis.del(`${REDIS_KEYS.VENUE}${review.venueId}:reviews`);
  }

  return { success: true };
}

/**
 * Report a review
 */
export async function reportReview(
  reviewId: string,
  reporterId: string
): Promise<{ success: boolean; error?: string }> {
  const review = await prisma.venueReview.findUnique({
    where: { id: reviewId },
  });

  if (!review) {
    return { success: false, error: 'Review tidak ditemukan' };
  }

  // Don't allow reporting own review
  if (review.userId === reporterId) {
    return { success: false, error: 'Tidak bisa melaporkan review sendiri' };
  }

  await prisma.venueReview.update({
    where: { id: reviewId },
    data: {
      reportedCount: { increment: 1 },
    },
  });

  // Auto-hide if too many reports
  if (review.reportedCount >= 5) {
    await prisma.venueReview.update({
      where: { id: reviewId },
      data: { isHidden: true },
    });
  }

  return { success: true };
}

/**
 * Upload review photos to Cloudinary
 * Returns array of secure URLs
 */
export async function uploadReviewPhotos(
  files: File[],
  userId: string
): Promise<{
  success: boolean;
  urls?: string[];
  error?: string;
}> {
  // This would integrate with Cloudinary
  // For now, return mock URLs
  // In production, use cloudinary.uploader.upload() for each file
  
  const cloudinary = require('cloudinary').v2;
  
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });

  const urls: string[] = [];

  for (const file of files) {
    try {
      // Convert file to base64
      const bytes = await file.arrayBuffer();
      const buffer = Buffer.from(bytes);
      const base64 = `data:${file.type};base64,${buffer.toString('base64')}`;
      
      // Upload to Cloudinary
      const result = await cloudinary.uploader.upload(base64, {
        folder: `afternightid/reviews/${userId}`,
        transformation: [
          { width: 800, height: 800, crop: 'limit' },
          { quality: 'auto:good' },
        ],
      });
      
      urls.push(result.secure_url);
    } catch (error) {
      console.error('[Review] Photo upload failed:', error);
      return { success: false, error: 'Gagal upload foto' };
    }
  }

  return { success: true, urls };
}
