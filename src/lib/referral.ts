/**
 * Referral System
 * Handles referral code generation and reward distribution
 */

import prisma from "@/lib/prisma";
import { awardXP } from "./xp-listener";

/**
 * Generate unique referral code
 */
function generateReferralCode(): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

/**
 * Get or create referral code for user
 */
export async function getOrCreateReferralCode(userId: string): Promise<string> {
  // Check existing referral
  const existing = await prisma.referral.findFirst({
    where: { referrerId: userId },
  });

  if (existing) {
    return existing.referralCode;
  }

  // Generate unique code
  let code = generateReferralCode();
  let attempts = 0;
  
  // Ensure uniqueness
  while (attempts < 5) {
    const exists = await prisma.referral.findUnique({
      where: { referralCode: code },
    });
    
    if (!exists) break;
    code = generateReferralCode();
    attempts++;
  }

  // Create referral record
  await prisma.referral.create({
    data: {
      referrerId: userId,
      refereeId: "", // Will be filled when used
      referralCode: code,
      isRewarded: false,
    },
  });

  return code;
}

/**
 * Apply referral code
 */
export async function applyReferralCode(
  refereeId: string,
  referralCode: string
): Promise<{
  success: boolean;
  referrerDiscount: number;
  referrerXP: number;
  message: string;
}> {
  // Find referrer
  const referral = await prisma.referral.findUnique({
    where: { referralCode },
    include: {
      referrer: true,
    },
  });

  if (!referral) {
    return {
      success: false,
      referrerDiscount: 0,
      referrerXP: 0,
      message: "Invalid referral code",
    };
  }

  // Check if already used
  if (referral.refereeId) {
    return {
      success: false,
      referrerDiscount: 0,
      referrerXP: 0,
      message: "Referral code already used",
    };
  }

  // Check if referring self
  if (referral.referrerId === refereeId) {
    return {
      success: false,
      referrerDiscount: 0,
      referrerXP: 0,
      message: "Cannot refer yourself",
    };
  }

  // Update referral with referee
  await prisma.referral.update({
    where: { id: referral.id },
    data: {
      refereeId,
    },
  });

  // Award XP to referrer (non-blocking)
  awardXP({
    userId: referral.referrerId,
    eventType: "REFERRAL",
    description: `Referral sign-up`,
    amount: referral.referrerXP,
  }).catch(console.error);

  return {
    success: true,
    referrerDiscount: referral.refereeDiscount,
    referrerXP: referral.referrerXP,
    message: `Referral applied! You get ${referral.refereeDiscount}% discount`,
  };
}

/**
 * Claim referral rewards after first booking
 */
export async function claimReferralReward(booking: {
  id: string;
  userId: string;
  paymentStatus: string;
}): Promise<{ success: boolean; xpEarned: number }> {
  // Only process paid bookings
  if (booking.paymentStatus !== "PAID") {
    return { success: false, xpEarned: 0 };
  }

  // Find referral where user is referee
  const referral = await prisma.referral.findFirst({
    where: {
      refereeId: booking.userId,
      isRewarded: false,
    },
  });

  if (!referral) {
    return { success: false, xpEarned: 0 };
  }

  // Award XP to referrer
  await awardXP({
    userId: referral.referrerId,
    eventType: "REFERRAL",
    description: "Referral first booking completed",
    amount: referral.referrerXP,
  });

  // Mark as rewarded
  await prisma.referral.update({
    where: { id: referral.id },
    data: {
      isRewarded: true,
      rewardClaimedAt: new Date(),
    },
  });

  return {
    success: true,
    xpEarned: referral.referrerXP,
  };
}

/**
 * Get referral stats for a user
 */
export async function getReferralStats(userId: string) {
  const referrals = await prisma.referral.findMany({
    where: { referrerId: userId },
  });

  const totalReferrals = referrals.length;
  const successfulReferrals = referrals.filter((r) => r.isRewarded).length;
  const totalXPEarned = referrals
    .filter((r) => r.isRewarded)
    .reduce((sum, r) => sum + r.referrerXP, 0);

  const referralCode = await getOrCreateReferralCode(userId);

  return {
    referralCode,
    totalReferrals,
    successfulReferrals,
    totalXPEarned,
    pendingReferrals: totalReferrals - successfulReferrals,
  };
}
