"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Database, HardDrive, Cloud, RefreshCw, CheckCircle, XCircle, AlertTriangle, Activity } from "lucide-react";

interface SystemStatus {
  database: { status: string; latency: number; error: string | null };
  redis: { status: string; latency: number; error: string | null };
  storage: { status: string; latency: number; error: string | null };
}

interface SystemHealthClientProps {
  initialStatus: SystemStatus;
}

const STATUS_CONFIG = {
  healthy: { color: "text-green-400", bg: "bg-green-500/20", border: "border-green-500/30", icon: CheckCircle },
  unhealthy: { color: "text-red-400", bg: "bg-red-500/20", border: "border-red-500/30", icon: XCircle },
  configured: { color: "text-blue-400", bg: "bg-blue-500/20", border: "border-blue-500/30", icon: CheckCircle },
  not_configured: { color: "text-yellow-400", bg: "bg-yellow-500/20", border: "border-yellow-500/30", icon: AlertTriangle },
  unknown: { color: "text-gray-400", bg: "bg-gray-500/20", border: "border-gray-500/30", icon: Activity },
};

export function SystemHealthClient({ initialStatus }: SystemHealthClientProps) {
  const [status, setStatus] = useState<SystemStatus>(initialStatus);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const checkHealth = async () => {
    setIsRefreshing(true);
    try {
      const res = await fetch("/api/admin/health");
      const data = await res.json();
      setStatus(data);
    } catch (error) {
      console.error("Failed to fetch health:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    // Auto-refresh every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const services = [
    {
      name: "PostgreSQL Database",
      key: "database" as keyof SystemStatus,
      icon: Database,
      description: "Main database for all application data",
    },
    {
      name: "Redis Cache",
      key: "redis" as keyof SystemStatus,
      icon: HardDrive,
      description: "Session management and caching layer",
    },
    {
      name: "Cloud Storage",
      key: "storage" as keyof SystemStatus,
      icon: Cloud,
      description: "Image and media storage (Cloudinary)",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Refresh Button */}
      <div className="flex justify-end">
        <button
          onClick={checkHealth}
          disabled={isRefreshing}
          className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-500 text-white rounded-lg transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          Refresh Status
        </button>
      </div>

      {/* Service Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {services.map((service) => {
          const serviceStatus = status[service.key];
          const config = STATUS_CONFIG[serviceStatus.status as keyof typeof STATUS_CONFIG] || STATUS_CONFIG.unknown;
          const Icon = service.icon;
          const StatusIcon = config.icon;

          return (
            <motion.div
              key={service.key}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`
                relative p-6 rounded-xl border backdrop-blur-xl
                bg-gray-800/50 ${config.border}
              `}
            >
              {/* Glow effect */}
              <div className={`absolute inset-0 rounded-xl ${config.bg} opacity-20`} />

              <div className="relative">
                <div className="flex items-start justify-between mb-4">
                  <div className={`p-3 rounded-lg ${config.bg}`}>
                    <Icon className={`w-6 h-6 ${config.color}`} />
                  </div>
                  <div className={`flex items-center gap-1.5 ${config.color}`}>
                    <StatusIcon className="w-4 h-4" />
                    <span className="text-sm font-medium capitalize">{serviceStatus.status.replace("_", " ")}</span>
                  </div>
                </div>

                <h3 className="text-lg font-semibold text-white mb-1">{service.name}</h3>
                <p className="text-sm text-gray-400 mb-4">{service.description}</p>

                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-500">Latency</span>
                  <span className={`font-mono ${serviceStatus.latency < 100 ? "text-green-400" : serviceStatus.latency < 500 ? "text-yellow-400" : "text-red-400"}`}>
                    {serviceStatus.latency}ms
                  </span>
                </div>

                {serviceStatus.error && (
                  <div className="mt-3 p-2 rounded-lg bg-red-500/10 border border-red-500/20">
                    <p className="text-xs text-red-400">{serviceStatus.error}</p>
                  </div>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* System Uptime */}
      <div className="bg-gray-800/50 rounded-xl p-6 border border-purple-500/20">
        <h3 className="text-lg font-semibold text-white mb-4">System Information</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <p className="text-sm text-gray-500">Node.js Version</p>
            <p className="text-white font-mono">v20.x</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Next.js Version</p>
            <p className="text-white font-mono">v14.x</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Prisma Version</p>
            <p className="text-white font-mono">v6.x</p>
          </div>
          <div>
            <p className="text-sm text-gray-500">Environment</p>
            <p className="text-white font-mono">{process.env.NODE_ENV || "development"}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
