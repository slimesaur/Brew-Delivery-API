import { Notification as PrismaNotification, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Notification } from '@/domain/enterprise/entities/notification';

export class PrismaNotificationMapper {
  static toDomain(raw: PrismaNotification): Notification {
    return Notification.create(
      {
        title: raw.title,
        content: raw.content,
        recipientId: new UniqueEntityID(raw.recipient_id),
        readAt: raw.read_at,
        createdAt: raw.created_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(
    notification: Notification,
  ): Prisma.NotificationUncheckedCreateInput {
    return {
      id: notification.id.toString(),
      recipient_id: notification.recipientId.toString(),
      title: notification.title,
      content: notification.content,
      read_at: notification.readAt,
      created_at: notification.createdAt,
    };
  }
}
