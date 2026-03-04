/**
 * Geospatial Service for AfterNightID
 * Provides venue search by location
 */

import prisma from './prisma';
import { redis, REDIS_KEYS } from './redis';

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface VenueSearchParams {
  latitude: number;
  longitude: number;
  radiusKm?: number;
  limit?: number;
  offset?: number;
  category?: string;
  isVerified?: boolean;
  isOpenNow?: boolean;
}

export interface VenueWithDistance {
  id: string;
  name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
  coverImage: string | null;
  phone: string | null;
  whatsapp: string | null;
  openingTime: string | null;
  closingTime: string | null;
  isVerified: boolean;
  distanceKm: number;
}

export function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

export async function findNearbyVenues(params: VenueSearchParams): Promise<VenueWithDistance[]> {
  const { latitude, longitude, radiusKm = 10, limit = 20, offset = 0, isVerified } = params;

  const cacheKey = `${REDIS_KEYS.VENUE_NEARBY}${latitude.toFixed(2)}:${longitude.toFixed(2)}:${radiusKm}:${limit}:${offset}`;
  if (redis) {
    const cached = await redis.get<VenueWithDistance[]>(cacheKey);
    if (cached) return cached;
  }

  const where: any = { isActive: true, latitude: { not: null }, longitude: { not: null } };
  if (isVerified !== undefined) where.isVerified = isVerified;

  const venues = await prisma.venue.findMany({
    where,
    select: { id: true, name: true, address: true, latitude: true, longitude: true, coverImage: true, phone: true, whatsapp: true, openingTime: true, closingTime: true, isVerified: true },
    take: 100,
  });

  const venuesWithDistance: VenueWithDistance[] = venues
    .map((v: any) => {
      if (!v.latitude || !v.longitude) return null;
      const distance = calculateDistance(latitude, longitude, v.latitude, v.longitude);
      return { ...v, distanceKm: Math.round(distance * 100) / 100 };
    })
    .filter((v: any): v is VenueWithDistance => v !== null && v.distanceKm <= radiusKm)
    .sort((a: VenueWithDistance, b: VenueWithDistance) => a.distanceKm - b.distanceKm)
    .slice(offset, offset + limit);

  if (redis && venuesWithDistance.length > 0) {
    await redis.set(cacheKey, venuesWithDistance, { ex: 300 });
  }

  return venuesWithDistance;
}

export async function getVenueWithDistance(venueId: string, userLatitude?: number, userLongitude?: number): Promise<VenueWithDistance | null> {
  const venue = await prisma.venue.findUnique({
    where: { id: venueId },
    select: { id: true, name: true, address: true, latitude: true, longitude: true, coverImage: true, phone: true, whatsapp: true, openingTime: true, closingTime: true, isVerified: true, isActive: true },
  });

  if (!venue) return null;

  let distanceKm = 0;
  if (userLatitude && userLongitude && venue.latitude && venue.longitude) {
    distanceKm = calculateDistance(userLatitude, userLongitude, venue.latitude, venue.longitude);
  }

  return { ...venue, distanceKm: Math.round(distanceKm * 100) / 100 };
}

export function isVenueOpen(openingTime: string | null, closingTime: string | null): boolean {
  if (!openingTime || !closingTime) return true;
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  const [openHour, openMin] = openingTime.split(':').map(Number);
  const [closeHour, closeMin] = closingTime.split(':').map(Number);
  const openTime = openHour * 60 + openMin;
  const closeTime = closeHour * 60 + closeMin;
  if (closeTime < openTime) return currentTime >= openTime || currentTime < closeTime;
  return currentTime >= openTime && currentTime < closeTime;
}

export function getVenueStatus(openingTime: string | null, closingTime: string | null): { isOpen: boolean; message: string } {
  if (!openingTime || !closingTime) return { isOpen: true, message: 'Buka setiap hari' };
  const isOpen = isVenueOpen(openingTime, closingTime);
  if (isOpen) return { isOpen: true, message: `Buka hingga ${closingTime}` };
  return { isOpen: false, message: `Buka ${openingTime}` };
}

export async function createVenue(ownerId: string, data: any) {
  return await prisma.venue.create({ data: { ...data, ownerId } });
}

export async function updateVenue(venueId: string, ownerId: string, data: any) {
  const venue = await prisma.venue.findUnique({ where: { id: venueId }, select: { ownerId: true } });
  if (!venue || venue.ownerId !== ownerId) throw new Error('Unauthorized');
  return await prisma.venue.update({ where: { id: venueId }, data });
}
