import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Notification,
  NotificationProps,
} from '@/domain/enterprise/entities/notification';
import { Notification as PrismaNotification, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaNotificationMapper extends Mapper<
  Notification,
  PrismaNotification,
  Prisma.NotificationUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'title', prismaKey: 'title' },
    { domainKey: 'content', prismaKey: 'content' },
    {
      domainKey: 'recipientId',
      prismaKey: 'recipient_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    { domainKey: 'readAt', prismaKey: 'read_at' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
  ];

  toDomain(raw: PrismaNotification): Notification {
    const props = {} as NotificationProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Notification.create(props, new UniqueEntityID(raw.id));
  }
}
