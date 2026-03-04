/**
 * Environment Variables Validation for AfterNightID
 * Run at build time to ensure all required env vars are defined
 */

const requiredEnvVars = [
  "DATABASE_URL",
  "NEXTAUTH_SECRET",
  "NEXTAUTH_URL",
] as const;

const optionalEnvVars = [
  // Cloudinary (for image uploads)
  "CLOUDINARY_CLOUD_NAME",
  "CLOUDINARY_API_KEY",
  "CLOUDINARY_API_SECRET",
  "CLOUDINARY_UPLOAD_PRESET",
  // AWS S3 (alternative to Cloudinary)
  "AWS_REGION",
  "AWS_ACCESS_KEY_ID",
  "AWS_SECRET_ACCESS_KEY",
  "AWS_BUCKET_NAME",
  // Auth providers
  "GOOGLE_CLIENT_ID",
  "GOOGLE_CLIENT_SECRET",
  "GITHUB_ID",
  "GITHUB_SECRET",
  // Analytics
  "ANALYTICS_WRITE_KEY",
  // Email & Cron
  "RESEND_API_KEY",
  "CRON_SECRET",
  // Admin email for reports
  "ADMIN_EMAIL",
] as const;

// Supabase / Pusher for real-time live streaming
const realtimeEnvVars = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "SUPABASE_SERVICE_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "PUSHER_APP_ID",
  "PUSHER_KEY",
  "PUSHER_SECRET",
  "NEXT_PUBLIC_PUSHER_CLUSTER",
] as const;

type RequiredEnvVar = (typeof requiredEnvVars)[number];
type OptionalEnvVar = (typeof optionalEnvVars)[number];

/**
 * Get all missing required environment variables
 */
function getMissingEnvVars(): RequiredEnvVar[] {
  return requiredEnvVars.filter(
    (varName) => !process.env[varName]
  ) as RequiredEnvVar[];
}

/**
 * Check if running in production
 */
function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}

/**
 * Validate environment variables and throw if critical ones are missing
 */
export function validateEnv(): {
  isValid: boolean;
  missing: string[];
  warnings: string[];
} {
  const missing = getMissingEnvVars();
  const warnings: string[] = [];

  // Check optional vars and warn if missing
  optionalEnvVars.forEach((varName) => {
    if (!process.env[varName]) {
      warnings.push(`${varName} is not defined (optional)`);
    }
  });

  // In production, certain vars become required
  if (isProduction()) {
    if (!process.env.CLOUDINARY_CLOUD_NAME && !process.env.AWS_BUCKET_NAME) {
      warnings.push(
        "Production should have either CLOUDINARY_CLOUD_NAME or AWS_BUCKET_NAME"
      );
    }
  }

  return {
    isValid: missing.length === 0,
    missing,
    warnings,
  };
}

/**
 * Assert environment variables - throws if validation fails
 * Use this at application startup
 */
export function assertEnv(): void {
  const { isValid, missing, warnings } = validateEnv();

  if (warnings.length > 0) {
    console.warn("⚠️  Environment Warnings:", warnings);
  }

  if (!isValid) {
    const error = new Error(
      `Missing required environment variables: ${missing.join(", ")}`
    );
    console.error("❌ Environment Validation Failed:", error.message);
    throw error;
  }

  console.log("✅ Environment variables validated successfully");
}

/**
 * Type-safe getter for environment variables
 */
export function getEnvVar<K extends string>(
  key: K,
  defaultValue?: string
): string | undefined {
  return process.env[key] ?? defaultValue;
}

/**
 * Get required env var or throw
 */
export function getRequiredEnvVar(key: RequiredEnvVar): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`Required environment variable ${key} is not defined`);
  }
  return value;
}

// Run validation in development
if (process.env.NODE_ENV !== "production") {
  const { isValid, missing } = validateEnv();
  if (!isValid) {
    console.warn(
      `⚠️  Missing required env vars in development: ${missing.join(", ")}`
    );
  }
}

export type { RequiredEnvVar, OptionalEnvVar };
