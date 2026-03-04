/**
 * XP Event Listener
 * Automatically awards XP for user actions
 */

import prisma from "@/lib/prisma";

// Re-export awardXP for use in other modules
export { awardXP };

// XP Values for each event type
const XP_VALUES: Record<string, number> = {
  CHECK_IN: 500,
  REVIEW_VERIFIED: 100,
  BOOKING: 50,
  TRANSACTION_BONUS: 200, // For transactions > 1 juta
  REFERRAL: 300,
  FIRST_VISIT: 150,
  STREAK_BONUS: 100, // Per day of streak
  BADGE_EARNED: 0, // Badge-specific
  TRANSACTION: 200, // For high-value transactions
};

// Level thresholds (cumulative XP required)
const LEVEL_THRESHOLDS = [
  0,      // Level 1
  1000,   // Level 2
  2500,   // Level 3
  5000,   // Level 4
  10000,  // Level 5
  18000,  // Level 6
  30000,  // Level 7
  45000,  // Level 8
  65000,  // Level 9
  90000,  // Level 10
  120000, // Level 11
  160000, // Level 12
  210000, // Level 13
  270000, // Level 14
  340000, // Level 15
  420000, // Level 16
  510000, // Level 17
  610000, // Level 18
  720000, // Level 19
  850000, // Level 20
  // ... continues similarly
];

/**
 * Get current level based on total XP
 */
export function getLevelFromXP(totalXP: number): number {
  for (let i = LEVEL_THRESHOLDS.length - 1; i >= 0; i--) {
    if (totalXP >= LEVEL_THRESHOLDS[i]) {
      return i + 1;
    }
  }
  return 1;
}

/**
 * Get XP needed for next level
 */
export function getXPForNextLevel(currentLevel: number): number {
  const nextLevel = currentLevel + 1;
  if (nextLevel > LEVEL_THRESHOLDS.length) {
    // Extrapolate for higher levels
    const lastIndex = LEVEL_THRESHOLDS.length - 1;
    const lastXP = LEVEL_THRESHOLDS[lastIndex];
    const growth = 150000; // Additional XP per level beyond 20
    return lastXP + (nextLevel - 20) * growth;
  }
  return LEVEL_THRESHOLDS[nextLevel - 1];
}

/**
 * Get current level progress
 */
export function getLevelProgress(currentXP: number): {
  level: number;
  currentLevelXP: number;
  nextLevelXP: number;
  progress: number;
} {
  const level = getLevelFromXP(currentXP);
  const nextLevelXP = getXPForNextLevel(level);
  const prevLevelXP = level > 1 ? LEVEL_THRESHOLDS[level - 2] || 0 : 0;
  const currentLevelXP = currentXP - prevLevelXP;
  const levelRange = nextLevelXP - prevLevelXP;
  const progress = Math.min(100, (currentLevelXP / levelRange) * 100);

  return {
    level,
    currentLevelXP,
    nextLevelXP,
    progress,
  };
}

/**
 * Initialize or get user level record
 */
async function getOrCreateUserLevel(userId: string) {
  let userLevel = await prisma.userLevel.findUnique({
    where: { userId },
  });

  if (!userLevel) {
    userLevel = await prisma.userLevel.create({
      data: {
        userId,
        level: 1,
        currentXP: 0,
        totalXP: 0,
      },
    });
  }

  return userLevel;
}

/**
 * Award XP to user
 */
async function awardXP(params: {
  userId: string;
  eventType: "CHECK_IN" | "REVIEW_VERIFIED" | "BOOKING" | "TRANSACTION" | "REFERRAL" | "FIRST_VISIT" | "STREAK" | "BADGE_EARNED";
  venueId?: string;
  bookingId?: string;
  reviewId?: string;
  badgeId?: string;
  description?: string;
  multiplier?: number;
  amount?: number; // Override default XP amount
}): Promise<{ newLevel: number; leveledUp: boolean }> {
  const {
    userId,
    eventType,
    venueId,
    bookingId,
    reviewId,
    badgeId,
    description,
    multiplier = 1.0,
    amount,
  } = params;

  // Get default XP amount
  let xpAmount = amount || XP_VALUES[eventType] || 0;
  
  // Apply multiplier
  xpAmount = Math.round(xpAmount * multiplier);

  if (xpAmount <= 0) {
    return { newLevel: 1, leveledUp: false };
  }

  // Get or create user level
  const userLevel = await getOrCreateUserLevel(userId);
  const oldLevel = userLevel.level;

  // Calculate new XP
  const newTotalXP = userLevel.totalXP + xpAmount;
  const newLevel = getLevelFromXP(newTotalXP);
  const leveledUp = newLevel > oldLevel;

  // Update user level
  const updateData: any = {
    totalXP: newTotalXP,
    currentXP: newTotalXP - (LEVEL_THRESHOLDS[newLevel - 2] || 0),
    level: newLevel,
    lastActiveAt: new Date(),
  };

  // Update stats based on event type
  switch (eventType) {
    case "CHECK_IN":
      updateData.checkInCount = { increment: 1 };
      updateData.currentStreak = { increment: 1 };
      break;
    case "REVIEW_VERIFIED":
      updateData.reviewCount = { increment: 1 };
      break;
    case "BOOKING":
      updateData.bookingCount = { increment: 1 };
      break;
    case "TRANSACTION":
      updateData.totalSpent = { increment: params.amount || 0 };
      break;
    case "BADGE_EARNED":
      // Badge will be added separately
      break;
  }

  await prisma.userLevel.update({
    where: { userId },
    data: updateData,
  });

  // Log XP history
  await prisma.xPHistory.create({
    data: {
      userId,
      eventType,
      xpAmount,
      venueId,
      bookingId,
      reviewId,
      badgeId,
      description,
      multiplier,
    },
  });

  // Check and award badges
  await checkAndAwardBadges(userId);

  return { newLevel, leveledUp };
}

/**
 * Check and award badges based on user stats
 */
async function checkAndAwardBadges(userId: string) {
  const userLevel = await prisma.userLevel.findUnique({
    where: { userId },
  });

  if (!userLevel) return;

  // Get all badges not yet earned
  const earnedBadges = await prisma.userBadge.findMany({
    where: { userId },
    select: { badgeId: true },
  });
  const earnedBadgeIds = earnedBadges.map((b) => b.badgeId);

  const availableBadges = await prisma.badge.findMany({
    where: {
      id: { notIn: earnedBadgeIds },
    },
  });

  const newBadges: string[] = [];

  for (const badge of availableBadges) {
    let shouldAward = false;

    switch (badge.requirementType) {
      case "CHECK_IN":
        shouldAward = userLevel.checkInCount >= badge.requirementValue;
        break;
      case "REVIEW":
        shouldAward = userLevel.reviewCount >= badge.requirementValue;
        break;
      case "SPEND":
        shouldAward = userLevel.totalSpent >= badge.requirementValue;
        break;
      case "STREAK":
        shouldAward = userLevel.longestStreak >= badge.requirementValue;
        break;
    }

    if (shouldAward) {
      await prisma.userBadge.create({
        data: {
          userId,
          badgeId: badge.id,
        },
      });

      // Add XP reward for badge
      if (badge.xpReward > 0) {
        await awardXP({
          userId,
          eventType: "BADGE_EARNED",
          badgeId: badge.id,
          description: `Earned badge: ${badge.name}`,
          amount: badge.xpReward,
        });
      }

      // Update user's badges array
      await prisma.userLevel.update({
        where: { userId },
        data: {
          badges: { push: badge.code },
        },
      });

      newBadges.push(badge.name);
    }
  }

  return newBadges;
}

/**
 * Handle check-in event
 */
export async function handleCheckIn(params: {
  userId: string;
  venueId: string;
  bookingId?: string;
}): Promise<{ newLevel: number; leveledUp: boolean; newBadges?: string[] }> {
  const userLevel = await getOrCreateUserLevel(params.userId);
  const lastActive = userLevel.lastActiveAt;

  // Check if this is a new day for streak
  const today = new Date();
  const lastDay = lastActive ? new Date(lastActive) : null;

  let multiplier = 1.0;
  let isFirstVisit = false;

  if (lastDay) {
    const daysDiff = Math.floor(
      (today.getTime() - lastDay.getTime()) / (1000 * 60 * 60 * 24)
    );
    
    if (daysDiff === 1) {
      // Consecutive day - bonus XP
      multiplier = 1.0 + (userLevel.currentStreak * 0.1); // 10% bonus per streak day
    } else if (daysDiff > 1) {
      // Streak broken - reset
      multiplier = 1.0;
    }
    // Same day - no bonus, no penalty
  } else {
    isFirstVisit = true;
  }

  // Award XP for check-in
  const result = await awardXP({
    userId: params.userId,
    eventType: isFirstVisit ? "FIRST_VISIT" : "CHECK_IN",
    venueId: params.venueId,
    bookingId: params.bookingId,
    description: isFirstVisit
      ? `First visit to venue`
      : `Check-in at venue`,
    multiplier,
  });

  // Check for streak badges
  const newBadges = await checkAndAwardBadges(params.userId);

  return {
    ...result,
    newBadges,
  };
}

/**
 * Handle verified review
 */
export async function handleVerifiedReview(params: {
  userId: string;
  venueId: string;
  reviewId: string;
}): Promise<{ newLevel: number; leveledUp: boolean }> {
  return awardXP({
    userId: params.userId,
    eventType: "REVIEW_VERIFIED",
    venueId: params.venueId,
    reviewId: params.reviewId,
    description: "Verified review",
  });
}

/**
 * Handle high-value transaction
 */
export async function handleTransaction(params: {
  userId: string;
  venueId: string;
  amount: number;
}): Promise<{ newLevel: number; leveledUp: boolean }> {
  let eventType: "TRANSACTION" | "BOOKING" = "BOOKING";
  let multiplier = 1.0;

  // If transaction > 1 juta, give bonus XP
  if (params.amount >= 1000000) {
    eventType = "TRANSACTION";
    multiplier = 1.0 + (params.amount / 1000000) * 0.5; // Bonus based on amount
  }

  return awardXP({
    userId: params.userId,
    eventType,
    venueId: params.venueId,
    description: `Transaction: ${params.amount}`,
    multiplier,
    amount: params.amount >= 1000000 ? XP_VALUES.TRANSACTION_BONUS : undefined,
  });
}

/**
 * Get user level info
 */
export async function getUserLevelInfo(userId: string) {
  const userLevel = await getOrCreateUserLevel(userId);
  
  const progress = getLevelProgress(userLevel.totalXP);
  
  // Get earned badges with details
  const userBadges = await prisma.userBadge.findMany({
    where: { userId },
    include: { badge: true },
    orderBy: { earnedAt: "desc" },
  });

  // Get recent XP history
  const recentHistory = await prisma.xPHistory.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: {
      venue: {
        select: { name: true },
      },
    },
  });

  return {
    ...progress,
    checkInCount: userLevel.checkInCount,
    reviewCount: userLevel.reviewCount,
    bookingCount: userLevel.bookingCount,
    totalSpent: userLevel.totalSpent,
    currentStreak: userLevel.currentStreak,
    longestStreak: userLevel.longestStreak,
    badges: userBadges.map((ub) => ({
      id: ub.badge.id,
      code: ub.badge.code,
      name: ub.badge.name,
      description: ub.badge.description,
      icon: ub.badge.icon,
      rarity: ub.badge.rarity,
      earnedAt: ub.earnedAt,
    })),
    recentHistory: recentHistory.map((h) => ({
      id: h.id,
      eventType: h.eventType,
      xpAmount: h.xpAmount,
      description: h.description,
      venueName: h.venue?.name,
      createdAt: h.createdAt,
    })),
  };
}

/**
 * Seed default badges
 */
export async function seedBadges() {
  const defaultBadges = [
    // Check-in badges
    {
      code: "FIRST_STEPS",
      name: "First Steps",
      description: "Check in to your first venue",
      icon: "👣",
      requirementType: "CHECK_IN",
      requirementValue: 1,
      xpReward: 50,
      rarity: "common",
    },
    {
      code: "REGULAR",
      name: "Regular",
      description: "Check in 10 times",
      icon: "⭐",
      requirementType: "CHECK_IN",
      requirementValue: 10,
      xpReward: 200,
      rarity: "common",
    },
    {
      code: "PARTY_ANIMAL",
      name: "Party Animal",
      description: "Check in 25 times",
      icon: "🕺",
      requirementType: "CHECK_IN",
      requirementValue: 25,
      xpReward: 500,
      rarity: "rare",
    },
    {
      code: "CLUB_LEGEND",
      name: "Club Legend",
      description: "Check in 100 times",
      icon: "👑",
      requirementType: "CHECK_IN",
      requirementValue: 100,
      xpReward: 2000,
      rarity: "legendary",
    },
    // Review badges
    {
      code: "CRITIC",
      name: "Critic",
      description: "Write 5 verified reviews",
      icon: "📝",
      requirementType: "REVIEW",
      requirementValue: 5,
      xpReward: 250,
      rarity: "rare",
    },
    {
      code: "ELITE_REVIEWER",
      name: "Elite Reviewer",
      description: "Write 25 verified reviews",
      icon: "🏆",
      requirementType: "REVIEW",
      requirementValue: 25,
      xpReward: 1000,
      rarity: "epic",
    },
    // Spend badges
    {
      code: "BIG_SPENDER",
      name: "Big Spender",
      description: "Spend over Rp 5,000,000",
      icon: "💰",
      requirementType: "SPEND",
      requirementValue: 5000000,
      xpReward: 500,
      rarity: "rare",
    },
    {
      code: "VIP_MEMBER",
      name: "VIP Member",
      description: "Spend over Rp 25,000,000",
      icon: "💎",
      requirementType: "SPEND",
      requirementValue: 25000000,
      xpReward: 2500,
      rarity: "legendary",
    },
    // Streak badges
    {
      code: "WEEKLY",
      name: "Weekly",
      description: "Visit 7 days in a row",
      icon: "🔥",
      requirementType: "STREAK",
      requirementValue: 7,
      xpReward: 350,
      rarity: "rare",
    },
    {
      code: "MONTHLY",
      name: "Monthly",
      description: "Visit 30 days in a row",
      icon: "🌟",
      requirementType: "STREAK",
      requirementValue: 30,
      xpReward: 1500,
      rarity: "epic",
    },
  ];

  for (const badge of defaultBadges) {
    await prisma.badge.upsert({
      where: { code: badge.code },
      update: badge,
      create: badge,
    });
  }

  console.log("Badges seeded successfully");
}
