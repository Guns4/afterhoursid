/**
 * Environment Variables Validation for AfterNightID
 * Using Zod for type-safe validation
 */

import { z } from "zod";

// =====================================================
// Zod Schemas for Environment Variables
// =====================================================

// Public variables (safe to expose to client)
const publicEnvSchema = z.object({
  NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
  NEXTAUTH_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional(),
  NEXT_PUBLIC_PUSHER_CLUSTER: z.string().optional(),
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
});

// Private variables (server-side only - NEVER expose to client)
const privateEnvSchema = z.object({
  // Database
  DATABASE_URL: z.string().min(1, "DATABASE_URL is required"),
  
  // NextAuth
  NEXTAUTH_SECRET: z.string().min(32, "NEXTAUTH_SECRET must be at least 32 characters"),
  
  // Auth Providers
  GOOGLE_CLIENT_ID: z.string().optional(),
  GOOGLE_CLIENT_SECRET: z.string().optional(),
  GITHUB_ID: z.string().optional(),
  GITHUB_SECRET: z.string().optional(),
  
  // Supabase (Server-side only!)
  SUPABASE_SERVICE_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  
  // Pusher (Server-side)
  PUSHER_APP_ID: z.string().optional(),
  PUSHER_KEY: z.string().optional(),
  PUSHER_SECRET: z.string().optional(),
  
  // Cloudinary
  CLOUDINARY_URL: z.string().optional(),
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  CLOUDINARY_UPLOAD_PRESET: z.string().optional(),
  
  // AWS S3 (Alternative)
  AWS_REGION: z.string().optional(),
  AWS_ACCESS_KEY_ID: z.string().optional(),
  AWS_SECRET_ACCESS_KEY: z.string().optional(),
  AWS_BUCKET_NAME: z.string().optional(),
  
  // Analytics
  ANALYTICS_WRITE_KEY: z.string().optional(),
  
  // Email
  RESEND_API_KEY: z.string().optional(),
  
  // Cron
  CRON_SECRET: z.string().min(16, "CRON_SECRET must be at least 16 characters"),
  
  // Admin
  ADMIN_EMAIL: z.string().email().optional(),
  
  // Payment Gateways
  MIDTRANS_SERVER_KEY: z.string().optional(),
  MIDTRANS_CLIENT_KEY: z.string().optional(),
  MIDTRANS_ENVIRONMENT: z.enum(["sandbox", "production"]).default("sandbox"),
  XENDIT_SECRET_KEY: z.string().optional(),
  XENDIT_PUBLIC_KEY: z.string().optional(),
  
  // Prisma
  PRISMA_CLIENT_ENGINE_TYPE: z.enum(["binary", "library", "engine-connector"]).default("binary"),
  
  // Production Hardening
  NEXT_PUBLIC_SITE_URL: z.string().url().optional(),
  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("info"),
  
  // Rate Limiting
  RATE_LIMIT_TOKEN: z.string().optional(),
  RATE_LIMIT_URL: z.string().url().optional(),
  
  // Backup (S3/R2)
  BACKUP_S3_BUCKET: z.string().optional(),
  BACKUP_S3_REGION: z.string().optional(),
  BACKUP_S3_ACCESS_KEY: z.string().optional(),
  BACKUP_S3_SECRET_KEY: z.string().optional(),
  
  // Cloudflare R2
  R2_ACCOUNT_ID: z.string().optional(),
  R2_ACCESS_KEY_ID: z.string().optional(),
  R2_SECRET_ACCESS_KEY: z.string().optional(),
  R2_BUCKET_NAME: z.string().optional(),
  R2_PUBLIC_URL: z.string().url().optional(),
});

// Combined schema
const envSchema = z.object({
  ...publicEnvSchema.shape,
  ...privateEnvSchema.shape,
});

// Type inference
export type EnvConfig = z.infer<typeof envSchema>;

// =====================================================
// Validation Functions
// =====================================================

let cachedEnv: EnvConfig | null = null;

/**
 * Validate and parse environment variables
 * Throws error if validation fails
 */
export function validateEnv(): {
  success: boolean;
  data?: EnvConfig;
  errors?: string[];
  warnings?: string[];
} {
  const result = envSchema.safeParse(process.env);
  
  if (!result.success) {
    const errors = result.error.errors.map((err) => 
      `${err.path.join(".")}: ${err.message}`
    );
    return { success: false, errors };
  }
  
  cachedEnv = result.data;
  
  const warnings: string[] = [];
  
  // Check for potentially dangerous combinations
  if (result.data.NODE_ENV === "production") {
    if (!result.data.DATABASE_URL.includes("sslmode=require")) {
      warnings.push("DATABASE_URL should include sslmode=require in production");
    }
    if (!result.data.NEXTAUTH_SECRET || result.data.NEXTAUTH_SECRET.length < 32) {
      warnings.push("NEXTAUTH_SECRET should be at least 32 characters in production");
    }
  }
  
  // Warn about missing optional but recommended vars
  if (!result.data.CLOUDINARY_CLOUD_NAME && !result.data.AWS_BUCKET_NAME) {
    warnings.push("Consider adding CLOUDINARY_CLOUD_NAME or AWS_BUCKET_NAME for image uploads");
  }
  
  if (!result.data.GOOGLE_CLIENT_ID) {
    warnings.push("GOOGLE_CLIENT_ID not set - Google OAuth will not work");
  }
  
  return { 
    success: true, 
    data: result.data,
    warnings: warnings.length > 0 ? warnings : undefined 
  };
}

/**
 * Assert environment is valid - throws if not
 */
export function assertEnv(): EnvConfig {
  const result = validateEnv();
  
  if (!result.success) {
    console.error("❌ Environment Validation Failed:");
    result.errors?.forEach((err) => console.error(`  - ${err}`));
    throw new Error(`Environment validation failed: ${result.errors?.join(", ")}`);
  }
  
  if (result.warnings) {
    console.warn("⚠️  Environment Warnings:");
    result.warnings.forEach((warn) => console.warn(`  - ${warn}`));
  }
  
  console.log("✅ Environment variables validated successfully");
  return result.data!;
}

/**
 * Get validated environment config (cached)
 */
export function getEnv(): EnvConfig {
  if (!cachedEnv) {
    return assertEnv();
  }
  return cachedEnv;
}

/**
 * Check if running in production
 */
export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

/**
 * Check if running in development
 */
export function isDevelopment(): boolean {
  return process.env.NODE_ENV === "development";
}

// =====================================================
// Security Check Functions
// =====================================================

/**
 * WARNING: This function helps detect if secret keys might be leaked to client
 * Returns list of variables that should NOT be exposed to client
 */
export function getServerOnlyVars(): string[] {
  return [
    "DATABASE_URL",
    "NEXTAUTH_SECRET",
    "SUPABASE_SERVICE_KEY",
    "SUPABASE_SERVICE_ROLE_KEY",
    "PUSHER_SECRET",
    "CLOUDINARY_API_SECRET",
    "AWS_SECRET_ACCESS_KEY",
    "MIDTRANS_SERVER_KEY",
    "XENDIT_SECRET_KEY",
    "RESEND_API_KEY",
    "CRON_SECRET",
  ];
}

/**
 * Validate that server-only vars don't have NEXT_PUBLIC_ prefix
 */
export function checkForClientLeaks(): string[] {
  const serverOnlyVars = getServerOnlyVars();
  const leaks: string[] = [];
  
  serverOnlyVars.forEach((varName) => {
    if (process.env[`NEXT_PUBLIC_${varName}`]) {
      leaks.push(`NEXT_PUBLIC_${varName} - This exposes secret to client!`);
    }
  });
  
  return leaks;
}

// =====================================================
// Initialize Validation
// =====================================================

// Run validation at startup (in development)
if (process.env.NODE_ENV !== "production") {
  try {
    assertEnv();
  } catch (error) {
    console.error("Failed to validate environment:", error);
  }
}

// Export types
export type { RequiredEnvVar, OptionalEnvVar } from "./env";
