/**
 * Health Check Module
 * Comprehensive health verification for production deployment
 */

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

// Health check components
export interface HealthCheckResult {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  uptime: number;
  version: string;
  checks: {
    [key: string]: {
      status: "pass" | "fail" | "warn";
      message?: string;
      latency?: number;
      details?: any;
    };
  };
}

// Server start time (for uptime calculation)
const serverStartTime = Date.now();

// Check database connection
async function checkDatabase(): Promise<{
  status: "pass" | "fail" | "warn";
  message?: string;
  latency?: number;
}> {
  const start = Date.now();
  
  try {
    // Simple query to test connection
    await prisma.$queryRaw`SELECT 1`;
    
    const latency = Date.now() - start;
    
    return {
      status: latency > 1000 ? "warn" : "pass",
      message: latency > 1000 ? "Database latency is high" : "Database connected",
      latency,
    };
  } catch (error: any) {
    return {
      status: "fail",
      message: `Database error: ${error.message}`,
    };
  }
}

// Check Redis connection
async function checkRedis(): Promise<{
  status: "pass" | "fail" | "warn";
  message?: string;
  latency?: number;
}> {
  const start = Date.now();
  
  try {
    // Try to import and use redis
    const { redis } = await import("@/lib/redis");
    
    if (!redis) {
      return {
        status: "warn",
        message: "Redis not configured",
      };
    }
    
    await redis.ping();
    
    const latency = Date.now() - start;
    
    return {
      status: latency > 500 ? "warn" : "pass",
      message: "Redis connected",
      latency,
    };
  } catch (error: any) {
    // Redis is optional, so we warn instead of fail
    return {
      status: "warn",
      message: "Redis not available",
    };
  }
}

// Check external APIs
async function checkExternalAPIs(): Promise<{
  status: "pass" | "fail" | "warn";
  message?: string;
  details?: any;
}> {
  const results: any = {};
  let allPass = true;
  
  // Check Cloudinary
  try {
    const cloudinaryUrl = `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/ping`;
    const cloudinaryResponse = await fetch(cloudinaryUrl, { 
      method: "GET",
      // Don't timeout - just let it fail
    });
    
    results.cloudinary = {
      status: cloudinaryResponse.ok ? "pass" : "fail",
      statusCode: cloudinaryResponse.status,
    };
    
    if (!cloudinaryResponse.ok) allPass = false;
  } catch (error: any) {
    results.cloudinary = {
      status: "fail",
      error: error.message,
    };
    allPass = false;
  }
  
  // Check Midtrans
  if (process.env.MIDTRANS_SERVER_KEY) {
    try {
      const midtransUrl = "https://api.midtrans.com/v2/status";
      const response = await fetch(midtransUrl, {
        method: "GET",
        headers: {
          Authorization: `Basic ${Buffer.from(`${process.env.MIDTRANS_SERVER_KEY}:`).toString("base64")}`,
        },
      });
      
      results.midtrans = {
        status: response.status === 401 || response.status === 404 ? "pass" : "warn",
        statusCode: response.status,
      };
    } catch (error: any) {
      results.midtrans = {
        status: "warn",
        error: error.message,
      };
    }
  }
  
  return {
    status: allPass ? "pass" : "warn",
    message: allPass ? "All external APIs available" : "Some external APIs unavailable",
    details: results,
  };
}

// Check system resources (memory, etc.)
function checkSystemResources(): {
  status: "pass" | "fail" | "warn";
  message?: string;
  details?: any;
} {
  const memoryUsage = process.memoryUsage();
  const heapUsedMB = Math.round(memoryUsage.heapUsed / 1024 / 1024);
  const heapTotalMB = Math.round(memoryUsage.heapTotal / 1024 / 1024);
  const heapUsagePercent = Math.round((heapUsedMB / heapTotalMB) * 100);
  
  let status: "pass" | "fail" | "warn" = "pass";
  let message = "System resources OK";
  
  if (heapUsagePercent > 90) {
    status = "fail";
    message = "Memory usage critical";
  } else if (heapUsagePercent > 75) {
    status = "warn";
    message = "Memory usage high";
  }
  
  return {
    status,
    message,
    details: {
      heapUsed: `${heapUsedMB}MB`,
      heapTotal: `${heapTotalMB}MB`,
      heapUsagePercent,
      rss: `${Math.round(memoryUsage.rss / 1024 / 1024)}MB`,
    },
  };
}

// Main health check handler
export async function GET(): Promise<NextResponse> {
  const start = Date.now();
  
  // Run all checks in parallel
  const [dbCheck, redisCheck, externalCheck, systemCheck] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkExternalAPIs(),
    checkSystemResources(),
  ]);
  
  const checks = {
    database: dbCheck,
    redis: redisCheck,
    externalApis: externalCheck,
    system: systemCheck,
  };
  
  // Determine overall status
  let overallStatus: "healthy" | "degraded" | "unhealthy" = "healthy";
  
  const hasFail = Object.values(checks).some((check) => check.status === "fail");
  const hasWarn = Object.values(checks).some((check) => check.status === "warn");
  
  if (hasFail) {
    overallStatus = "unhealthy";
  } else if (hasWarn) {
    overallStatus = "degraded";
  }
  
  const result: HealthCheckResult = {
    status: overallStatus,
    timestamp: new Date().toISOString(),
    uptime: Math.round((Date.now() - serverStartTime) / 1000),
    version: process.env.npm_package_version || "1.0.0",
    checks,
  };
  
  const statusCode = overallStatus === "healthy" ? 200 : overallStatus === "degraded" ? 200 : 503;
  
  return NextResponse.json(result, {
    status: statusCode,
    headers: {
      "Cache-Control": "no-store, max-age=0",
      "X-Health-Check-Time": `${Date.now() - start}ms`,
    },
  });
}

// Liveness probe (simple)
export async function HEAD(): Promise<NextResponse> {
  return new NextResponse(null, { status: 200 });
}
