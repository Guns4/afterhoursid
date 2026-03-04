/**
 * Redis Client for AfterNightID
 * Uses Upstash Redis for caching, rate limiting, and expiring ads
 * 
 * Gracefully handles missing Redis configuration
 */

import { Redis } from '@upstash/redis';

// Create Redis client only if credentials are provided
const redisUrl = process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = redisUrl && redisToken 
  ? new Redis({
      url: redisUrl,
      token: redisToken,
    })
  : null;

// Flag to check if Redis is available
export const isRedisAvailable = redis !== null;

// Key prefixes for organized data
export const REDIS_KEYS = {
  // Rate limiting
  RATELIMIT: 'ratelimit:',
  
  // Ads & Promos
  AD: 'ad:',
  AD_ACTIVE: 'ads:active',
  AD_CLICK: 'ad:click:',
  
  // Caching
  USER: 'user:',
  VENUE: 'venue:',
  VENUE_NEARBY: 'venue:nearby:',
  
  // Live streaming
  LIVE_VIEWER: 'live:viewer:',
  LIVE_LIKE: 'live:like:',
  
  // Sessions
  SESSION: 'session:',
} as const;

// Helper to set expiry in seconds
export async function setWithExpiry(key: string, value: unknown, expirySeconds: number): Promise<void> {
  if (!redis) return;
  await redis.set(key, value, { ex: expirySeconds });
}

// Helper to get value
export async function getValue<T>(key: string): Promise<T | null> {
  if (!redis) return null;
  const value = await redis.get(key);
  return value as T | null;
}

// Helper to delete key
export async function deleteKey(key: string): Promise<void> {
  if (!redis) return;
  await redis.del(key);
}

// Helper to increment counter
export async function increment(key: string, by = 1): Promise<number> {
  if (!redis) return 0;
  return await redis.incrby(key, by);
}

// Helper to get TTL
export async function getTTL(key: string): Promise<number> {
  if (!redis) return -1;
  return await redis.ttl(key);
}
