import { prisma } from '@/lib/prisma';
import { NotificationType, EntityType } from '@prisma/client';

export class NotificationService {
  static async create(data: {
    userId: string;
    type: NotificationType;
    actorId?: string;
    entityId?: string;
    entityType?: EntityType;
    message: string;
  }) {
    return prisma.notification.create({ data });
  }

  static async getUnreadCount(userId: string) {
    return prisma.notification.count({
      where: { userId, isRead: false },
    });
  }

  static async markAsRead(id: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id, userId },
      data: { isRead: true },
    });
  }
}