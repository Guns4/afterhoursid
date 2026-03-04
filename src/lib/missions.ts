/**
 * Daily Missions System
 * Handles mission generation, progress tracking, and rewards
 */

import prisma from "@/lib/prisma";
import { getJakartaTime } from "@/lib/venue-hours";
import { awardXP } from "./xp-listener";

/**
 * Get today's missions for a user
 */
export async function getUserDailyMissions(userId: string) {
  const today = getJakartaTime();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Get active missions for today
  const missions = await prisma.dailyMission.findMany({
    where: {
      isActive: true,
      startDate: { lte: tomorrow },
      endDate: { gte: today },
    },
  });

  // Get user's progress for today
  const userMissions = await prisma.userMission.findMany({
    where: {
      userId,
      date: {
        gte: today,
        lt: tomorrow,
      },
    },
    include: {
      mission: true,
    },
  });

  // Create mission progress map
  const progressMap = new Map(
    userMissions.map((um) => [um.missionId, um])
  );

  // Combine missions with progress
  return missions.map((mission) => {
    const userMission = progressMap.get(mission.id);
    
    return {
      id: mission.id,
      code: mission.code,
      title: mission.title,
      description: mission.description,
      type: mission.type,
      targetValue: mission.targetValue,
      xpReward: mission.xpReward,
      progress: userMission?.progress || 0,
      isCompleted: userMission?.isCompleted || false,
      completedAt: userMission?.completedAt,
    };
  });
}

/**
 * Update mission progress
 */
export async function updateMissionProgress(params: {
  userId: string;
  missionType: "CHECK_IN_COUNT" | "VENUE_VISIT" | "BOOKING_EARLY" | "REVIEW_WRITE" | "SPEND_AMOUNT";
  value?: number;
  venueId?: string;
  category?: string;
}): Promise<{ completed: string[]; xpEarned: number }> {
  const { userId, missionType, value = 1, venueId, category } = params;

  const today = getJakartaTime();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  // Find matching active missions
  const missions = await prisma.dailyMission.findMany({
    where: {
      type: missionType,
      isActive: true,
      startDate: { lte: tomorrow },
      endDate: { gte: today },
      // Apply filters
      ...(category ? { category } : {}),
    },
  });

  const completed: string[] = [];
  let totalXPEarned = 0;

  for (const mission of missions) {
    // Get or create user mission - use date field for daily tracking
    let userMission = await prisma.userMission.findFirst({
      where: {
        userId,
        missionId: mission.id,
        date: {
          gte: today,
          lt: tomorrow,
        },
      },
    });

    if (!userMission) {
      userMission = await prisma.userMission.create({
        data: {
          userId,
          missionId: mission.id,
          date: today, // Set the date for daily tracking
          progress: 0,
        },
      });
    }

    // Skip if already completed
    if (userMission.isCompleted) continue;

    // Update progress
    const newProgress = userMission.progress + value;
    const isCompleted = newProgress >= mission.targetValue;

    await prisma.userMission.update({
      where: { id: userMission.id },
      data: {
        progress: newProgress,
        isCompleted,
        completedAt: isCompleted ? new Date() : null,
      },
    });

    // Award XP if just completed
    if (isCompleted) {
      completed.push(mission.code);
      totalXPEarned += mission.xpReward;

      // Award XP (non-blocking)
      awardXP({
        userId,
        eventType: "BADGE_EARNED",
        description: `Daily mission: ${mission.title}`,
        amount: mission.xpReward,
      }).catch(console.error);
    }
  }

  return { completed, xpEarned: totalXPEarned };
}

/**
 * Seed default daily missions
 */
export async function seedDailyMissions() {
  const today = getJakartaTime();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const endOfWeek = new Date(today);
  endOfWeek.setDate(endOfWeek.getDate() + 7);

  const missions = [
    // Check-in missions
    {
      code: "CHECK_IN_TWICE",
      title: "rajut Malam",
      description: "Check-in di 2 venue berbeda",
      type: "CHECK_IN_COUNT" as const,
      targetValue: 2,
      xpReward: 200,
      category: null,
      city: null,
      minTime: null,
    },
    {
      code: "CHECK_IN_THRICE",
      title: "Party All Night",
      description: "Check-in di 3 venue berbeda",
      type: "CHECK_IN_COUNT" as const,
      targetValue: 3,
      xpReward: 400,
      category: null,
      city: null,
      minTime: null,
    },
    // Early booking
    {
      code: "EARLY_BIRD",
      title: "Early Bird",
      description: "Booking sebelum jam 9 malam",
      type: "BOOKING_EARLY" as const,
      targetValue: 1,
      xpReward: 150,
      category: null,
      city: null,
      minTime: "21:00",
    },
    // Review
    {
      code: "CRITIC_DAY",
      title: "Night Critic",
      description: "Tulis 1 review hari ini",
      type: "REVIEW_WRITE" as const,
      targetValue: 1,
      xpReward: 100,
      category: null,
      city: null,
      minTime: null,
    },
    // Spend
    {
      code: "HIGH_ROLLER",
      title: "High Roller",
      description: "Spend Rp 500.000+",
      type: "SPEND_AMOUNT" as const,
      targetValue: 500000,
      xpReward: 300,
      category: null,
      city: null,
      minTime: null,
    },
  ];

  for (const mission of missions) {
    await prisma.dailyMission.upsert({
      where: { code: mission.code },
      update: {
        ...mission,
        startDate: today,
        endDate: endOfWeek,
        isActive: true,
      },
      create: {
        ...mission,
        startDate: today,
        endDate: endOfWeek,
        isActive: true,
      },
    });
  }

  console.log("Daily missions seeded");
}

/**
 * Get mission stats for admin
 */
export async function getMissionStats() {
  const today = getJakartaTime();
  today.setHours(0, 0, 0, 0);
  
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);

  const activeMissions = await prisma.dailyMission.count({
    where: {
      isActive: true,
      startDate: { lte: tomorrow },
      endDate: { gte: today },
    },
  });

  const completedToday = await prisma.userMission.count({
    where: {
      isCompleted: true,
      completedAt: {
        gte: today,
        lt: tomorrow,
      },
    },
  });

  const totalProgress = await prisma.userMission.aggregate({
    where: {
      createdAt: { gte: today },
    },
    _sum: {
      progress: true,
    },
  });

  return {
    activeMissions,
    completedToday,
    totalProgress: totalProgress._sum.progress || 0,
  };
}
