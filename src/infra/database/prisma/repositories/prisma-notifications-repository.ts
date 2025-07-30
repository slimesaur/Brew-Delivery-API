import { NotificationsRepository } from '@/domain/application/repositories/notifications-repository';
import { Notification } from '@/domain/enterprise/entities/notification';
import { Injectable } from '@nestjs/common';

import { PrismaNotificationMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaNotificationsRepository implements NotificationsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Notification | null> {
    const notification = await this.prisma.notification.findUnique({
      where: {
        id,
      },
    });

    if (!notification) {
      return null;
    }

    return new PrismaNotificationMapper().toDomain(notification);
  }

  async create(notification: Notification): Promise<void> {
    const data = new PrismaNotificationMapper().toPrisma(notification);

    await this.prisma.notification.create({
      data,
    });
  }

  async save(notification: Notification): Promise<void> {
    const data = new PrismaNotificationMapper().toPrisma(notification, true);

    await this.prisma.notification.update({
      where: {
        id: notification.id.toString(),
      },
      data,
    });
  }

  async updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void> {
    await this.prisma.notification.updateMany({
      where: { recipient_id: oldUserId },
      data: { recipient_id: newUserId },
    });
  }
}
