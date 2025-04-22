import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { DomainEvent } from '@/core/events/domain-event';
import { EventDispatcherRepository } from '@/core/events/event-dispatcher-repository';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { Injectable } from '@nestjs/common';

import { PrismaDomainEventMapper } from './mappers';

@Injectable()
export class PrismaEventDispatcherRepository
  implements EventDispatcherRepository
{
  constructor(private prisma: PrismaService) {}

  async saveEvent(event: DomainEvent): Promise<void> {
    const data = PrismaDomainEventMapper.toPrisma(event);

    await this.prisma.event.create({
      data,
    });
  }

  async markEventsAsReady(entityId: UniqueEntityID): Promise<void> {
    await this.prisma.event.updateMany({
      where: {
        entity_id: entityId.toString(),
        status: 'draft',
      },
      data: {
        status: 'ready',
      },
    });
  }

  async fetchReadyEventsForEntity(
    entityId: UniqueEntityID,
  ): Promise<DomainEvent[]> {
    const events = await this.prisma.event.findMany({
      where: {
        entity_id: entityId.toString(),
        status: 'ready',
      },
      orderBy: {
        ocurred_at: 'asc',
      },
    });

    return events.map((event) => PrismaDomainEventMapper.toDomain(event));
  }

  async markAsDispatched(entityId: UniqueEntityID): Promise<void> {
    await this.prisma.event.updateMany({
      where: {
        entity_id: entityId.toString(),
        status: 'ready',
      },
      data: {
        status: 'published',
      },
    });
  }
}
