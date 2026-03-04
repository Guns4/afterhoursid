import { Suspense } from "react";
import { auth } from "@/app/api/auth/[...nextauth]/route";
import { redirect } from "next/navigation";
import { SystemHealthClient } from "./SystemHealthClient";

async function getSystemStatus() {
  type StatusError = string | null;
  
  const status: {
    database: { status: string; latency: number; error: StatusError };
    redis: { status: string; latency: number; error: StatusError };
    storage: { status: string; latency: number; error: StatusError };
  } = {
    database: { status: "unknown", latency: 0, error: null },
    redis: { status: "unknown", latency: 0, error: null },
    storage: { status: "unknown", latency: 0, error: null },
  };

  // Check Database
  const dbStart = Date.now();
  try {
    const { default: prisma } = await import("@/lib/prisma");
    await prisma.$queryRaw`SELECT 1`;
    status.database = { status: "healthy", latency: Date.now() - dbStart, error: null };
  } catch (error: any) {
    status.database = { status: "unhealthy", latency: Date.now() - dbStart, error: error.message };
  }

  // Check Redis
  const redisStart = Date.now();
  try {
    const { redis } = await import("@/lib/redis");
    if (redis) {
      await redis.ping();
      status.redis = { status: "healthy", latency: Date.now() - redisStart, error: null };
    } else {
      status.redis = { status: "not_configured", latency: 0, error: "Redis not configured" };
    }
  } catch (error: any) {
    status.redis = { status: "unhealthy", latency: Date.now() - redisStart, error: error.message || "Unknown error" };
  }

  // Check Storage (Cloudinary)
  const storageStart = Date.now();
  try {
    // Just check if env is configured
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    status.storage = {
      status: cloudName ? "configured" : "not_configured",
      latency: Date.now() - storageStart,
      error: cloudName ? null : "Cloudinary not configured",
    };
  } catch (error: any) {
    status.storage = { status: "unhealthy", latency: Date.now() - storageStart, error: error.message };
  }

  return status;
}

export default async function SystemHealthPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/api/auth/signin");
  }

  const userRole = (session.user as any).role;
  if (userRole !== "ADMIN") {
    redirect("/");
  }

  const initialStatus = await getSystemStatus();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">System Health</h1>
        <p className="text-gray-400 mt-1">Monitor database, Redis, and storage connectivity</p>
      </div>

      <Suspense fallback={<div className="text-white">Loading system status...</div>}>
        <SystemHealthClient initialStatus={initialStatus} />
      </Suspense>
    </div>
  );
}
