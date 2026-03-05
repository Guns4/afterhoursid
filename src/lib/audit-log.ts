import prisma from "@/lib/prisma";

/**
 * Audit Log Service
 * Records all admin actions for security and compliance
 */

interface AuditLogParams {
  action: string;
  entityType: string;
  entityId?: string;
  adminId?: string;
  adminEmail?: string;
  adminName?: string;
  oldValue?: Record<string, unknown>;
  newValue?: Record<string, unknown>;
  description?: string;
  ipAddress?: string;
  userAgent?: string;
}

export async function createAuditLog(params: AuditLogParams) {
  return prisma.auditLog.create({
    data: {
      action: params.action as any,
      entityType: params.entityType,
      entityId: params.entityId,
      adminId: params.adminId,
      adminEmail: params.adminEmail,
      adminName: params.adminName,
      oldValue: (params.oldValue as any) || undefined,
      newValue: (params.newValue as any) || undefined,
      description: params.description,
      ipAddress: params.ipAddress,
      userAgent: params.userAgent,
    },
  });
}

export async function getAuditLogs(params: {
  action?: string;
  entityType?: string;
  entityId?: string;
  adminId?: string;
  startDate?: Date;
  endDate?: Date;
  page?: number;
  limit?: number;
}) {
  const { action, entityType, entityId, adminId, startDate, endDate, page = 1, limit = 20 } = params;

  const where: any = {};

  if (action) where.action = action;
  if (entityType) where.entityType = entityType;
  if (entityId) where.entityId = entityId;
  if (adminId) where.adminId = adminId;

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) where.createdAt.gte = startDate;
    if (endDate) where.createdAt.lte = endDate;
  }

  const [logs, total] = await Promise.all([
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.auditLog.count({ where }),
  ]);

  return {
    logs,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

// Convenience functions for common admin actions
export const audit = {
  venueCreated: (admin: { id: string; email: string; name?: string }, venue: { id: string; name: string }, ip?: string, ua?: string) =>
    createAuditLog({
      action: "VENUE_CREATED",
      entityType: "Venue",
      entityId: venue.id,
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      newValue: venue,
      description: `Created venue: ${venue.name}`,
      ipAddress: ip,
      userAgent: ua,
    }),

  venueTierChanged: (admin: { id: string; email: string; name?: string }, venue: { id: string; name: string }, oldTier: string, newTier: string, ip?: string, ua?: string) =>
    createAuditLog({
      action: "VENUE_TIER_CHANGED",
      entityType: "Venue",
      entityId: venue.id,
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      oldValue: { tier: oldTier },
      newValue: { tier: newTier },
      description: `Changed venue ${venue.name} tier from ${oldTier} to ${newTier}`,
      ipAddress: ip,
      userAgent: ua,
    }),

  venueApproved: (admin: { id: string; email: string; name?: string }, venue: { id: string; name: string }, ip?: string, ua?: string) =>
    createAuditLog({
      action: "VENUE_APPROVED",
      entityType: "Venue",
      entityId: venue.id,
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      description: `Approved venue: ${venue.name}`,
      ipAddress: ip,
      userAgent: ua,
    }),

  userRoleChanged: (admin: { id: string; email: string; name?: string }, user: { id: string; email: string }, oldRole: string, newRole: string, ip?: string, ua?: string) =>
    createAuditLog({
      action: "USER_ROLE_CHANGED",
      entityType: "User",
      entityId: user.id,
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      oldValue: { role: oldRole },
      newValue: { role: newRole },
      description: `Changed user ${user.email} role from ${oldRole} to ${newRole}`,
      ipAddress: ip,
      userAgent: ua,
    }),

  transactionRefunded: (admin: { id: string; email: string; name?: string }, transaction: { id: string; orderId: string; amount: number }, ip?: string, ua?: string) =>
    createAuditLog({
      action: "TRANSACTION_REFUNDED",
      entityType: "Transaction",
      entityId: transaction.id,
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      description: `Refunded transaction ${transaction.orderId} (${transaction.amount})`,
      ipAddress: ip,
      userAgent: ua,
    }),

  settingsUpdated: (admin: { id: string; email: string; name?: string }, settingKey: string, oldValue: unknown, newValue: unknown, ip?: string, ua?: string) =>
    createAuditLog({
      action: "SETTINGS_UPDATED",
      entityType: "System",
      adminId: admin.id,
      adminEmail: admin.email,
      adminName: admin.name,
      oldValue: { [settingKey]: oldValue },
      newValue: { [settingKey]: newValue },
      description: `Updated system setting: ${settingKey}`,
      ipAddress: ip,
      userAgent: ua,
    }),
};
