'use server';

/**
 * Promo & Ads Service for AfterNightID
 * Uses Redis for fast NoSQL-like storage
 */

import { redis } from '@/lib/redis';

export type VenueTier = "free" | "silver" | "gold" | "platinum";
export type AdPosition = "banner" | "search_top" | "search_result" | "featured";

export interface Promo {
  id: string;
  venueId: string;
  venueName: string;
  title: string;
  description: string;
  imageUrl: string;
  discount?: string;
  startDate: string;
  endDate: string;
  tier: VenueTier;
  position: AdPosition;
  isActive: boolean;
  clickCount: number;
  createdAt: string;
}

// Redis keys
const REDIS_KEYS = {
  PROMOS: 'promos:all',
  PROMO_BY_ID: (id: string) => `promo:${id}`,
  VENUE_PROMOS: (venueId: string) => `promos:venue:${venueId}`,
  ACTIVE_PROMOS: 'promos:active',
  AD_BANNER: 'ads:banner',
  AD_SEARCH_TOP: 'ads:search_top',
};

/**
 * Get all active promos
 */
export async function getActivePromos(): Promise<Promo[]> {
  if (!redis) return [];

  try {
    const cached = await redis.get<Promo[]>(REDIS_KEYS.ACTIVE_PROMOS);
    if (cached) return cached;

    // Fallback to fetching from all promos
    const allPromos = await redis.get<Promo[]>(REDIS_KEYS.PROMOS);
    if (!allPromos) return [];

    const now = new Date();
    const active = allPromos.filter(p => {
      const start = new Date(p.startDate);
      const end = new Date(p.endDate);
      return p.isActive && start <= now && end >= now;
    });

    await redis.set(REDIS_KEYS.ACTIVE_PROMOS, active, { ex: 300 });
    return active;
  } catch (error) {
    console.error('[Promo] Error fetching active promos:', error);
    return [];
  }
}

/**
 * Get promos by tier and position (for ad placement)
 */
export async function getPromosByTier(
  tier: VenueTier,
  position: AdPosition,
  limit: number = 5
): Promise<Promo[]> {
  const activePromos = await getActivePromos();
  
  // Filter by tier and position, then sort by tier priority
  const tierPriority: Record<VenueTier, number> = {
    platinum: 4,
    gold: 3,
    silver: 2,
    free: 1,
  };

  return activePromos
    .filter(p => p.tier === tier && p.position === position)
    .sort((a, b) => tierPriority[b.tier] - tierPriority[a.tier])
    .slice(0, limit);
}

/**
 * Get banner ads (PLATINUM only - top visibility)
 */
export async function getBannerAds(): Promise<Promo[]> {
  return getPromosByTier('platinum', 'banner', 3);
}

/**
 * Get search top ads (PLATINUM & GOLD)
 */
export async function getSearchTopAds(): Promise<Promo[]> {
  const platinum = await getPromosByTier('platinum', 'search_top', 2);
  const gold = await getPromosByTier('gold', 'search_top', 1);
  return [...platinum, ...gold].slice(0, 3);
}

/**
 * Get featured promos for homepage
 */
export async function getFeaturedPromos(): Promise<Promo[]> {
  const activePromos = await getActivePromos();
  return activePromos
    .filter(p => p.tier === 'platinum' || p.tier === 'gold')
    .slice(0, 6);
}

/**
 * Create a new promo (Owner dashboard)
 */
export async function createPromo(promo: Omit<Promo, 'id' | 'clickCount' | 'createdAt'>): Promise<Promo> {
  if (!redis) throw new Error('Redis not available');

  const newPromo: Promo = {
    ...promo,
    id: `promo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    clickCount: 0,
    createdAt: new Date().toISOString(),
  };

  // Get existing promos
  const existingPromos = await redis.get<Promo[]>(REDIS_KEYS.PROMOS) || [];
  
  // Add new promo
  const updatedPromos = [...existingPromos, newPromo];
  
  // Save to Redis
  await redis.set(REDIS_KEYS.PROMOS, updatedPromos);
  
  // Invalidate active promos cache
  await redis.del(REDIS_KEYS.ACTIVE_PROMOS);

  return newPromo;
}

/**
 * Update a promo (Owner dashboard)
 */
export async function updatePromo(id: string, updates: Partial<Promo>): Promise<Promo | null> {
  if (!redis) throw new Error('Redis not available');

  const existingPromos = await redis.get<Promo[]>(REDIS_KEYS.PROMOS) || [];
  const index = existingPromos.findIndex(p => p.id === id);
  
  if (index === -1) return null;

  const updatedPromo = { ...existingPromos[index], ...updates };
  existingPromos[index] = updatedPromo;

  await redis.set(REDIS_KEYS.PROMOS, existingPromos);
  await redis.del(REDIS_KEYS.ACTIVE_PROMOS);

  return updatedPromo;
}

/**
 * Delete a promo (Owner dashboard)
 */
export async function deletePromo(id: string): Promise<boolean> {
  if (!redis) throw new Error('Redis not available');

  const existingPromos = await redis.get<Promo[]>(REDIS_KEYS.PROMOS) || [];
  const filtered = existingPromos.filter(p => p.id !== id);

  if (filtered.length === existingPromos.length) return false;

  await redis.set(REDIS_KEYS.PROMOS, filtered);
  await redis.del(REDIS_KEYS.ACTIVE_PROMOS);

  return true;
}

/**
 * Track promo click (for analytics)
 */
export async function trackPromoClick(id: string): Promise<void> {
  if (!redis) return;

  const existingPromos = await redis.get<Promo[]>(REDIS_KEYS.PROMOS) || [];
  const index = existingPromos.findIndex(p => p.id === id);
  
  if (index !== -1) {
    existingPromos[index].clickCount += 1;
    await redis.set(REDIS_KEYS.PROMOS, existingPromos);
  }
}

/**
 * Get promos for a specific venue (Owner view)
 */
export async function getVenuePromos(venueId: string): Promise<Promo[]> {
  if (!redis) return [];
  
  const allPromos = await redis.get<Promo[]>(REDIS_KEYS.PROMOS) || [];
  return allPromos.filter(p => p.venueId === venueId);
}

/**
 * Initialize with sample data (for development)
 */
export async function initializeSamplePromos(): Promise<void> {
  if (!redis) return;

  const existing = await redis.get<Promo[]>(REDIS_KEYS.PROMOS);
  if (existing && existing.length > 0) return;

  const samplePromos: Promo[] = [
    {
      id: 'promo_1',
      venueId: 'venue_1',
      venueName: 'Club Platinum',
      title: 'Welcome Drink Free',
      description: 'Get a free welcome drink with any entry fee',
      imageUrl: '/promos/welcome.jpg',
      discount: 'FREE drink',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
      tier: 'platinum',
      position: 'banner',
      isActive: true,
      clickCount: 0,
      createdAt: new Date().toISOString(),
    },
    {
      id: 'promo_2',
      venueId: 'venue_2',
      venueName: 'Gold Lounge',
      title: '50% Off Entry',
      description: 'Half price entry before 11 PM',
      imageUrl: '/promos/entry.jpg',
      discount: '50% OFF',
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000).toISOString(),
      tier: 'gold',
      position: 'search_top',
      isActive: true,
      clickCount: 0,
      createdAt: new Date().toISOString(),
    },
  ];

  await redis.set(REDIS_KEYS.PROMOS, samplePromos);
  console.log('[Promo] Sample promos initialized');
}
