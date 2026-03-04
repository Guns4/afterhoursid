/**
 * Ads Service - NoSQL Integration via Upstash Redis
 * Handles expiring ads and promotional content with super-fast access
 */

import { redis, REDIS_KEYS } from './redis';

// Ad types
export type AdPlacement = 'feed' | 'explore' | 'live' | 'profile';
export type AdStatus = 'active' | 'paused' | 'expired';

export interface Ad {
  id: string;
  title: string;
  description?: string;
  imageUrl: string;
  linkUrl: string;
  placement: AdPlacement[];
  ownerId: string;
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  startDate: Date;
  endDate: Date;
  status: AdStatus;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Create a new ad (stored in Redis for fast access)
 */
export async function createAd(adData: Omit<Ad, 'id' | 'createdAt' | 'updatedAt' | 'impressions' | 'clicks' | 'spent'>): Promise<Ad> {
  if (!redis) throw new Error('Redis not available');
  
  const id = `ad_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  const now = new Date();
  
  const ad: Ad = {
    ...adData,
    id,
    impressions: 0,
    clicks: 0,
    spent: 0,
    createdAt: now,
    updatedAt: now,
  };
  
  const expirySeconds = Math.max(60, Math.floor((ad.endDate.getTime() - now.getTime()) / 1000));
  await redis.set(`${REDIS_KEYS.AD}${id}`, ad, { ex: expirySeconds });
  
  if (ad.status === 'active') {
    await redis.sadd(REDIS_KEYS.AD_ACTIVE, id);
  }
  
  return ad;
}

/**
 * Get active ads for a specific placement
 */
export async function getActiveAds(placement: AdPlacement, limit = 5): Promise<Ad[]> {
  if (!redis) return [];
  
  const adIds = await redis.smembers(REDIS_KEYS.AD_ACTIVE);
  if (!adIds || adIds.length === 0) return [];
  
  const ads: Ad[] = [];
  
  for (const id of adIds.slice(0, 20)) {
    const ad = await redis.get<Ad>(`${REDIS_KEYS.AD}${id}`);
    
    if (ad && ad.status === 'active') {
      const now = new Date();
      if (ad.startDate <= now && ad.endDate > now && ad.placement.includes(placement)) {
        if (ad.spent < ad.budget) {
          ads.push(ad);
        }
      }
    }
  }
  
  return ads.sort(() => Math.random() - 0.5).slice(0, limit);
}

/**
 * Track ad impression
 */
export async function trackAdImpression(adId: string): Promise<void> {
  if (!redis) return;
  
  const key = `${REDIS_KEYS.AD}${adId}`;
  const ad = await redis.get<Ad>(key);
  if (!ad) return;
  
  ad.impressions += 1;
  ad.updatedAt = new Date();
  
  const ttl = await redis.ttl(key);
  if (ttl > 0) await redis.set(key, ad, { ex: ttl });
  
  await redis.incr(`${REDIS_KEYS.AD_CLICK}${adId}:impressions`);
}

/**
 * Track ad click
 */
export async function trackAdClick(adId: string): Promise<void> {
  if (!redis) return;
  
  const key = `${REDIS_KEYS.AD}${adId}`;
  const ad = await redis.get<Ad>(key);
  if (!ad) return;
  
  ad.clicks += 1;
  ad.spent += calculateCostPerClick(ad);
  ad.updatedAt = new Date();
  
  const ttl = await redis.ttl(key);
  if (ttl > 0) await redis.set(key, ad, { ex: ttl });
  
  await redis.incr(`${REDIS_KEYS.AD_CLICK}${adId}:clicks`);
}

function calculateCostPerClick(ad: Ad): number {
  const placementMultipliers: Record<AdPlacement, number> = {
    feed: 500,
    explore: 750,
    live: 1000,
    profile: 250,
  };
  
  let baseCost = 500;
  for (const p of ad.placement) {
    baseCost = Math.max(baseCost, placementMultipliers[p]);
  }
  return baseCost;
}

/**
 * Pause an ad
 */
export async function pauseAd(adId: string): Promise<void> {
  if (!redis) return;
  
  const key = `${REDIS_KEYS.AD}${adId}`;
  const ad = await redis.get<Ad>(key);
  if (!ad) return;
  
  ad.status = 'paused';
  ad.updatedAt = new Date();
  
  const ttl = await redis.ttl(key);
  if (ttl > 0) await redis.set(key, ad, { ex: ttl });
  
  await redis.srem(REDIS_KEYS.AD_ACTIVE, adId);
}

/**
 * Resume an ad
 */
export async function resumeAd(adId: string): Promise<void> {
  if (!redis) return;
  
  const key = `${REDIS_KEYS.AD}${adId}`;
  const ad = await redis.get<Ad>(key);
  if (!ad) return;
  
  const now = new Date();
  if (ad.endDate > now) {
    ad.status = 'active';
    ad.updatedAt = now;
    
    const ttl = Math.floor((ad.endDate.getTime() - now.getTime()) / 1000);
    if (ttl > 0) {
      await redis.set(key, ad, { ex: ttl });
      await redis.sadd(REDIS_KEYS.AD_ACTIVE, adId);
    }
  }
}

/**
 * Get ad statistics
 */
export async function getAdStats(adId: string): Promise<{ impressions: number; clicks: number; ctr: number; spent: number } | null> {
  if (!redis) return null;
  
  const impressions = (await redis.get<number>(`${REDIS_KEYS.AD_CLICK}${adId}:impressions`)) || 0;
  const clicks = (await redis.get<number>(`${REDIS_KEYS.AD_CLICK}${adId}:clicks`)) || 0;
  const ad = await redis.get<Ad>(`${REDIS_KEYS.AD}${adId}`);
  if (!ad) return null;
  
  return {
    impressions,
    clicks,
    ctr: impressions > 0 ? (clicks / impressions) * 100 : 0,
    spent: ad.spent,
  };
}

/**
 * Clean up expired ads
 */
export async function cleanupExpiredAds(): Promise<number> {
  if (!redis) return 0;
  
  const adIds = await redis.smembers(REDIS_KEYS.AD_ACTIVE);
  let cleaned = 0;
  
  for (const id of adIds) {
    const ad = await redis.get<Ad>(`${REDIS_KEYS.AD}${id}`);
    
    if (ad && new Date() > ad.endDate) {
      ad.status = 'expired';
      await redis.set(`${REDIS_KEYS.AD}${id}`, ad, { ex: 86400 });
      await redis.srem(REDIS_KEYS.AD_ACTIVE, id);
      cleaned++;
    }
  }
  
  return cleaned;
}
