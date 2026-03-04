/**
 * Rate Limiting Middleware
 * Uses Upstash Redis for distributed rate limiting
 */

import { NextRequest, NextResponse } from "next/server";

// Rate limit configurations
const RATE_LIMITS = {
  // Auth endpoints - strict limit
  auth: {
    window: 60, // 1 minute
    limit: 5,   // 5 requests per minute
    message: "Too many login attempts. Please try again in 1 minute.",
  },
  
  // API endpoints - moderate limit
  api: {
    window: 60,  // 1 minute
    limit: 30,   // 30 requests per minute
    message: "Too many API requests. Please slow down.",
  },
  
  // Payment endpoints - very strict
  payment: {
    window: 60,  // 1 minute
    limit: 10,   // 10 requests per minute
    message: "Too many payment requests. Please wait.",
  },
  
  // Default - generous limit
  default: {
    window: 60,   // 1 minute
    limit: 100,  // 100 requests per minute
    message: "Rate limit exceeded.",
  },
};

// Simple in-memory rate limiter (fallback when Redis unavailable)
const memoryCache = new Map<string, { count: number; resetTime: number }>();

function checkMemoryRateLimit(identifier: string, limit: number, window: number): boolean {
  const now = Date.now();
  const key = identifier;
  
  const record = memoryCache.get(key);
  
  if (!record || now > record.resetTime) {
    // New window
    memoryCache.set(key, {
      count: 1,
      resetTime: now + window * 1000,
    });
    return true;
  }
  
  if (record.count >= limit) {
    // Rate limited
    return false;
  }
  
  // Increment count
  record.count++;
  return true;
}

export async function rateLimit(
  request: NextRequest,
  config?: {
    limit?: number;
    window?: number;
    key?: string;
  }
): Promise<{ success: boolean; remaining?: number; reset?: number }> {
  // Determine rate limit config based on path
  let limit = config?.limit || 100;
  let window = config?.window || 60;
  
  const path = request.nextUrl.pathname;
  
  if (path.includes("/api/auth/")) {
    const authConfig = RATE_LIMITS.auth;
    limit = authConfig.limit;
    window = authConfig.window;
  } else if (path.includes("/api/payment/")) {
    const paymentConfig = RATE_LIMITS.payment;
    limit = paymentConfig.limit;
    window = paymentConfig.window;
  } else if (path.startsWith("/api/")) {
    const apiConfig = RATE_LIMITS.api;
    limit = apiConfig.limit;
    window = apiConfig.window;
  }
  
  // Override with custom config if provided
  if (config?.limit) limit = config.limit;
  if (config?.window) window = config.window;
  
  // Get identifier (IP or user ID)
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || 
              request.headers.get("x-real-ip") || 
              "unknown";
  
  const identifier = config?.key || ip;
  
  // Try to use Upstash Redis if available
  try {
    const { RATE_LIMIT_TOKEN, RATE_LIMIT_URL } = process.env;
    
    if (RATE_LIMIT_TOKEN && RATE_LIMIT_URL) {
      // Use Upstash Redis
      const upstashUrl = `${RATE_LIMIT_URL}/incr/${identifier}`;
      
      const response = await fetch(upstashUrl, {
        headers: {
          Authorization: `Bearer ${RATE_LIMIT_TOKEN}`,
          "Content-Type": "application/json",
        },
        method: "POST",
        body: JSON.stringify({
          limit,
          window,
          deny_on_failure: false,
        }),
      });
      
      const data = await response.json();
      
      return {
        success: !data.is_allowed,
        remaining: data.remaining,
        reset: data.reset,
      };
    }
  } catch (error) {
    // Fall back to memory cache
    console.warn("Upstash rate limit unavailable, using memory cache");
  }
  
  // Fallback to memory cache
  const allowed = checkMemoryRateLimit(identifier, limit, window);
  
  return {
    success: allowed,
  };
}

// Middleware wrapper
export function withRateLimit(
  handler: (request: NextRequest) => Promise<NextResponse>,
  config?: {
    limit?: number;
    window?: number;
    key?: string;
  }
) {
  return async function (request: NextRequest): Promise<NextResponse> {
    const result = await rateLimit(request, config);
    
    if (!result.success) {
      return NextResponse.json(
        { error: RATE_LIMITS.default.message },
        { 
          status: 429,
          headers: {
            "X-RateLimit-Limit": String(config?.limit || 100),
            "X-RateLimit-Remaining": "0",
            "X-RateLimit-Reset": String(result.reset || Date.now() + 60000),
            "Retry-After": "60",
          },
        }
      );
    }
    
    const response = await handler(request);
    
    // Add rate limit headers
    response.headers.set("X-RateLimit-Limit", String(config?.limit || 100));
    if (result.remaining !== undefined) {
      response.headers.set("X-RateLimit-Remaining", String(result.remaining));
    }
    if (result.reset !== undefined) {
      response.headers.set("X-RateLimit-Reset", String(result.reset));
    }
    
    return response;
  };
}
