import prisma from '../config/database.js';

export const createAuditLog = async (userId, action, entity, entityId, details, req, staffId = null) => {
  try {
    await prisma.auditLog.create({
      data: {
        userId,
        staffId,
        action,
        entity,
        entityId,
        details: JSON.stringify(details),
        ipAddress: req?.ip || req?.connection?.remoteAddress,
        userAgent: req?.headers['user-agent']
      }
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // Don't throw error, just log it
  }
};
