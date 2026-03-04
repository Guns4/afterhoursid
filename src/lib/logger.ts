/**
 * Centralized Logging Service
 * Uses Pino for structured JSON logging
 */

import pino from "pino";

const isProduction = process.env.NODE_ENV === "production";

// Create logger instance
export const logger = pino({
  level: process.env.LOG_LEVEL || (isProduction ? "info" : "debug"),
  
  // Use JSON in production, pretty print in development
  transport: isProduction
    ? undefined
    : {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "SYS:standard",
          ignore: "pid,hostname",
        },
      },
  
  // Serializers
  serializers: {
    req: (req: any) => ({
      method: req.method,
      url: req.url,
      path: req.url?.pathname,
      parameters: req.url?.searchParams?.toString(),
      headers: {
        origin: req.headers?.origin,
        userAgent: req.headers?.["user-agent"],
      },
    }),
    
    res: (res: any) => ({
      statusCode: res.statusCode,
    }),
    
    err: (err: any) => ({
      type: err.type,
      message: err.message,
      stack: isProduction ? undefined : err.stack,
    }),
  },
  
  // Custom levels
  customLevels: {
    audit: 35,  // For audit logs
  },
});

// Request/Response logging middleware
export function createLoggerMiddleware() {
  return (req: any, res: any, next: any) => {
    const start = Date.now();
    
    // Log request
    logger.info({
      req,
      type: "request",
    }, `Incoming ${req.method} ${req.url}`);
    
    // Log response on finish
    res.on("finish", () => {
      const duration = Date.now() - start;
      
      logger.info({
        req,
        res,
        responseTime: duration,
        type: "response",
      }, `${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
    });
    
    next();
  };
}

// Error logging helper
export function logError(error: any, context?: Record<string, any>) {
  logger.error({
    err: error,
    context,
    type: "error",
  }, error.message || "An error occurred");
}

// Audit logging helper
export function auditLog(params: {
  action: string;
  userId?: string;
  resource?: string;
  resourceId?: string;
  details?: Record<string, any>;
  ipAddress?: string;
}) {
  const { action, userId, resource, resourceId, details, ipAddress } = params;
  
  logger.audit({
    action,
    userId,
    resource,
    resourceId,
    details,
    ipAddress,
    timestamp: new Date().toISOString(),
  }, `Audit: ${action}`);
}

// Create child logger with context
export function createLogger(context: Record<string, any>) {
  return logger.child(context);
}

// HTTP Error logging
export function logHttpError(error: any, req: any) {
  const statusCode = error.statusCode || 500;
  const is5xx = statusCode >= 500;
  
  const logLevel = is5xx ? "error" : "warn";
  
  logger[logLevel]({
    err: error,
    req,
    statusCode,
    type: "http_error",
  }, `${req.method} ${req.url} - ${statusCode} - ${error.message}`);
}

// Performance logging
export function logPerformance(label: string, duration: number, threshold: number = 1000) {
  if (duration > threshold) {
    logger.warn({
      label,
      duration,
      threshold,
      type: "performance",
    }, `Slow operation: ${label} took ${duration}ms`);
  } else {
    logger.debug({
      label,
      duration,
      type: "performance",
    }, `${label} took ${duration}ms`);
  }
}

export default logger;
