/**
 * Cron Job - Deactivate Expired Promos
 * Run daily at midnight to deactivate promos that have passed their endDate
 */

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

// Vercel Cron configuration
export async function GET(request: Request) {
  // Verify cron secret
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  
  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const now = new Date();

    // Find and deactivate expired promos
    const result = await prisma.promo.updateMany({
      where: {
        isActive: true,
        endDate: { lt: now },
      },
      data: {
        isActive: false,
      },
    });

    console.log(`[Cron] Deactivated ${result.count} expired promos`);

    // Also find and deactivate expired ad packages
    const adResult = await prisma.adPackage.updateMany({
      where: {
        isActive: true,
        endDate: { lt: now },
      },
      data: {
        isActive: false,
      },
    });

    console.log(`[Cron] Deactivated ${adResult.count} expired ad packages`);

    return NextResponse.json({
      success: true,
      deactivatedPromos: result.count,
      deactivatedAds: adResult.count,
    });
  } catch (error) {
    console.error("[Cron] Error deactivating expired promos:", error);
    return NextResponse.json(
      { error: "Failed to deactivate promos" },
      { status: 500 }
    );
  }
}
