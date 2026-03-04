import { NextRequest, NextResponse } from "next/server";
import { redis } from "@/lib/redis";

// Redis keys
const REDIS_KEYS = {
  PROMO_IMPRESSION: (promoId: string) => `promo:impression:${promoId}`,
  PROMO_CLICK: (promoId: string) => `promo:click:${promoId}`,
  AD_IMPRESSION: (adId: string) => `ad:impression:${adId}`,
  AD_CLICK: (adId: string) => `ad:click:${adId}`,
};

// POST - Track impression or click
export async function POST(request: NextRequest) {
  try {
    const { type, promoId, adId, metadata } = await request.json();

    if (!redis) {
      console.warn("[Promo Tracker] Redis not available");
      return NextResponse.json({ success: false, error: "Redis not available" });
    }

    if (type === "impression") {
      const key = promoId
        ? REDIS_KEYS.PROMO_IMPRESSION(promoId)
        : REDIS_KEYS.AD_IMPRESSION(adId || "unknown");

      // Increment impression counter
      await redis.incr(key);

      // Also store metadata for analytics
      if (metadata) {
        const today = new Date().toISOString().split("T")[0];
        await redis.lpush(`promo:impressions:${today}`, JSON.stringify({
          promoId,
          adId,
          timestamp: new Date().toISOString(),
          ...metadata,
        }));
        
        // Keep only last 1000 impressions per day
        await redis.ltrim(`promo:impressions:${today}`, 0, 999);
      }

      return NextResponse.json({ success: true });
    }

    if (type === "click") {
      const key = promoId
        ? REDIS_KEYS.PROMO_CLICK(promoId)
        : REDIS_KEYS.AD_CLICK(adId || "unknown");

      // Increment click counter
      await redis.incr(key);

      // Also store metadata for analytics
      if (metadata) {
        const today = new Date().toISOString().split("T")[0];
        await redis.lpush(`promo:clicks:${today}`, JSON.stringify({
          promoId,
          adId,
          timestamp: new Date().toISOString(),
          ...metadata,
        }));
      }

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: "Invalid type" }, { status: 400 });
  } catch (error) {
    console.error("[Promo Tracker] Error:", error);
    return NextResponse.json({ error: "Failed to track" }, { status: 500 });
  }
}

// GET - Get promo/ad performance stats
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const promoId = searchParams.get("promoId");
    const adId = searchParams.get("adId");
    const period = searchParams.get("period") || "7d"; // 7d, 30d, all

    if (!redis) {
      return NextResponse.json({
        impressions: 0,
        clicks: 0,
        ctr: 0,
      });
    }

    let impressions = 0;
    let clicks = 0;

    if (promoId) {
      impressions = parseInt((await redis.get(REDIS_KEYS.PROMO_IMPRESSION(promoId))) || "0");
      clicks = parseInt((await redis.get(REDIS_KEYS.PROMO_CLICK(promoId))) || "0");
    } else if (adId) {
      impressions = parseInt((await redis.get(REDIS_KEYS.AD_IMPRESSION(adId))) || "0");
      clicks = parseInt((await redis.get(REDIS_KEYS.AD_CLICK(adId))) || "0");
    }

    const ctr = impressions > 0 ? ((clicks / impressions) * 100).toFixed(2) : "0";

    return NextResponse.json({
      impressions,
      clicks,
      ctr: Number(ctr),
    });
  } catch (error) {
    console.error("[Promo Tracker] Error:", error);
    return NextResponse.json({ error: "Failed to get stats" }, { status: 500 });
  }
}
