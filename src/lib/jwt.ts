/**
 * JWT Utility Library for AfterNightID
 * Provides stateless authentication using JSON Web Tokens
 * 
 * Supports:
 * - Access tokens (short-lived, 15 min)
 * - Refresh tokens (long-lived, 7 days)
 * - Role-based payload encoding
 */

import jwt from 'jsonwebtoken';
import { cookies } from 'next/headers';

// JWT Secret from environment (should be at least 256 bits)
const JWT_SECRET = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET || 'dev-secret-change-in-production';
const ACCESS_TOKEN_EXPIRY = '15m'; // 15 minutes
const REFRESH_TOKEN_EXPIRY = '7d'; // 7 days

// Token payload types
export interface JWTPayload {
  userId: string;
  email: string;
  role: 'USER' | 'MARKETING' | 'OWNER' | 'ADMIN';
  iat?: number;
  exp?: number;
}

export interface RefreshPayload {
  userId: string;
  type: 'refresh';
  iat?: number;
  exp?: number;
}

/**
 * Generate an access token with user data
 */
export function generateAccessToken(payload: Omit<JWTPayload, 'iat' | 'exp'>): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: ACCESS_TOKEN_EXPIRY,
    issuer: 'afternightid',
    subject: payload.userId,
  });
}

/**
 * Generate a refresh token
 */
export function generateRefreshToken(userId: string): string {
  return jwt.sign(
    { userId, type: 'refresh' },
    JWT_SECRET,
    {
      expiresIn: REFRESH_TOKEN_EXPIRY,
      issuer: 'afternightid',
      subject: userId,
    }
  );
}

/**
 * Verify and decode an access token
 */
export function verifyAccessToken(token: string): JWTPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'afternightid',
    }) as JWTPayload;
    
    return decoded;
  } catch (error) {
    console.error('[JWT] Access token verification failed:', error);
    return null;
  }
}

/**
 * Verify and decode a refresh token
 */
export function verifyRefreshToken(token: string): RefreshPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET, {
      issuer: 'afternightid',
    }) as RefreshPayload;
    
    if (decoded.type !== 'refresh') {
      return null;
    }
    
    return decoded;
  } catch (error) {
    console.error('[JWT] Refresh token verification failed:', error);
    return null;
  }
}

/**
 * Extract token from Authorization header
 */
export function extractTokenFromHeader(authHeader: string | null): string | null {
  if (!authHeader) return null;
  
  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return null;
  }
  
  return parts[1];
}

/**
 * Get token from cookies (for server-side)
 */
export async function getTokenFromCookies(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('access_token');
  return token?.value || null;
}

/**
 * Set tokens as HTTP-only cookies
 */
export async function setAuthCookies(accessToken: string, refreshToken: string): Promise<void> {
  const cookieStore = await cookies();
  
  // Set access token (shorter expiry, but cookie max-age handles it)
  cookieStore.set('access_token', accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60, // 15 minutes in seconds
    path: '/',
  });
  
  // Set refresh token
  cookieStore.set('refresh_token', refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days in seconds
    path: '/',
  });
}

/**
 * Clear authentication cookies (logout)
 */
export async function clearAuthCookies(): Promise<void> {
  const cookieStore = await cookies();
  
  cookieStore.delete('access_token');
  cookieStore.delete('refresh_token');
}

/**
 * Refresh access token using refresh token
 */
export async function refreshAccessToken(refreshToken: string): Promise<JWTPayload | null> {
  const decoded = verifyRefreshToken(refreshToken);
  
  if (!decoded) {
    return null;
  }
  
  // In production, you'd fetch user from database to get latest role
  // For now, we'll create a new access token with the same claims
  // The role would be refreshed from the database
  
  // TODO: Fetch user from Prisma to get latest role
  // const user = await prisma.user.findUnique({ where: { id: decoded.userId } });
  
  return {
    userId: decoded.userId,
    email: '', // Would be fetched from DB
    role: 'USER', // Would be fetched from DB
  };
}

/**
 * Check if token is expired (for client-side use)
 */
export function isTokenExpired(token: string): boolean {
  try {
    const decoded = jwt.decode(token) as { exp?: number };
    if (!decoded?.exp) return true;
    
    // Add 5 second buffer
    return Date.now() >= (decoded.exp * 1000) - 5000;
  } catch {
    return true;
  }
}

/**
 * Get token expiration time (for client-side countdown)
 */
export function getTokenExpiration(token: string): Date | null {
  try {
    const decoded = jwt.decode(token) as { exp?: number };
    if (!decoded?.exp) return null;
    
    return new Date(decoded.exp * 1000);
  } catch {
    return null;
  }
}
