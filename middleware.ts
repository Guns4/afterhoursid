/**
 * Next.js Middleware - API Gateway & Security Layer
 * 
 * Features:
 * - Rate limiting (via Upstash Redis)
 * - Path-based routing
 * - Security headers
 * - Authentication checks
 */

import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { Ratelimit } from '@upstash/ratelimit';
import { redis, isRedisAvailable } from '@/lib/redis';

// Rate limiters - only initialize if Redis is available
let loginRatelimit: Ratelimit | null = null;
let paymentRatelimit: Ratelimit | null = null;
let apiRatelimit: Ratelimit | null = null;

if (isRedisAvailable && redis) {
  loginRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '60s'), // 5 attempts per minute
    prefix: 'ratelimit:login',
  });

  paymentRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(3, '60s'), // 3 attempts per minute
    prefix: 'ratelimit:payment',
  });

  apiRatelimit = new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, '60s'), // 100 requests per minute
    prefix: 'ratelimit:api',
  });
}

// Public paths that don't require auth
const publicPaths = [
  '/',
  '/api/auth',
  '/api/explore',
  '/api/payment/notification',
  '/explore',
  '/pricing',
  '/privacy',
  '/terms',
];

// Admin-only paths
const adminPaths = [
  '/dashboard/admin',
  '/api/admin',
];

// Owner/Admin paths
const privilegedPaths = [
  '/dashboard/owner',
  '/dashboard/marketing',
];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Security headers for all responses
  const response = NextResponse.next();
  response.headers.set('X-DNS-Prefetch-Control', 'on');
  response.headers.set('X-Frame-Options', 'SAMEORIGIN');
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set(
    'Content-Security-Policy',
    "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval'; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self' data:;"
  );

  // Skip rate limiting for public paths
  const isPublicPath = publicPaths.some(path => pathname.startsWith(path));
  
  if (isPublicPath) {
    return response;
  }

  // Skip rate limiting if Redis is not available
  if (!isRedisAvailable || !redis) {
    console.warn('[Middleware] Redis not available, skipping rate limiting');
    return response;
  }

  // Apply rate limiting
  // Get client identifier (IP or user ID if authenticated)
  const forwardedFor = request.headers.get('x-forwarded-for');
  const ip = forwardedFor ? forwardedFor.split(',')[0].trim() : 'unknown';
  const userId = request.headers.get('x-user-id');
  const identifier = userId || ip;

  // Rate limit based on endpoint type
  if (pathname.includes('/api/auth/login') || pathname.includes('/api/auth/signin')) {
    if (loginRatelimit) {
      const { success } = await loginRatelimit.limit(identifier);
      if (!success) {
        return NextResponse.json(
          { error: 'Terlalu banyak percobaan login. Silakan coba lagi dalam 1 menit.' },
          { status: 429, headers: { 'Retry-After': '60' } }
        );
      }
    }
  }

  if (pathname.includes('/api/payment') && !pathname.includes('/notification')) {
    if (paymentRatelimit) {
      const { success } = await paymentRatelimit.limit(identifier);
      if (!success) {
        return NextResponse.json(
          { error: 'Terlalu banyak permintaan pembayaran. Silakan coba lagi nanti.' },
          { status: 429, headers: { 'Retry-After': '60' } }
        );
      }
    }
  }

  // General API rate limit
  if (pathname.startsWith('/api/')) {
    if (apiRatelimit) {
      const { success } = await apiRatelimit.limit(identifier);
      if (!success) {
        return NextResponse.json(
          { error: 'Terlalu banyak permintaan. Silakan coba lagi nanti.' },
          { status: 429, headers: { 'Retry-After': '60' } }
        );
      }
    }
  }

  // Check authentication for protected routes
  const sessionToken = request.cookies.get('next-auth.session-token')?.value 
    || request.cookies.get('__Secure-next-auth.session-token')?.value;

  // Get user role from JWT token or cookie (if available)
  const userRole = request.cookies.get('user-role')?.value || 'guest';

  // For admin paths, require ADMIN role
  const isAdminPath = adminPaths.some(path => pathname.startsWith(path));
  if (isAdminPath && userRole !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // For owner paths, require OWNER or ADMIN role
  const isOwnerPath = pathname.startsWith('/dashboard/owner');
  if (isOwnerPath && userRole !== 'OWNER' && userRole !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  // For marketing paths, require MARKETING or ADMIN role
  const isMarketingPath = pathname.startsWith('/dashboard/marketing');
  if (isMarketingPath && userRole !== 'MARKETING' && userRole !== 'ADMIN') {
    return NextResponse.redirect(new URL('/', request.url));
  }

  return response;
}

// Configure which routes the middleware runs on
export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public files (public directory)
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
