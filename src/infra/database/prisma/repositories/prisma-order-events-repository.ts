import { OrderEventsRepository } from '@/domain/application/repositories/order-events-repository';
import { OrderEvent } from '@/domain/enterprise/entities/order-event';
import { Injectable } from '@nestjs/common';

import { PrismaOrderEventMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaOrderEventsRepository implements OrderEventsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<OrderEvent | null> {
    const orderEvent = await this.prisma.orderEvent.findUnique({
      where: {
        id,
      },
    });

    if (!orderEvent) {
      return null;
    }

    return PrismaOrderEventMapper.toDomain(orderEvent);
  }

  async findByExternalId(externalId: string): Promise<OrderEvent | null> {
    const orderEvent = await this.prisma.orderEvent.findFirst({
      where: {
        external_id: externalId,
      },
    });

    if (!orderEvent) {
      return null;
    }

    return PrismaOrderEventMapper.toDomain(orderEvent);
  }

  async save(orderEvent: OrderEvent): Promise<void> {
    const data = PrismaOrderEventMapper.toPrisma(orderEvent);

    await this.prisma.orderEvent.update({
      where: {
        id: orderEvent.id.toString(),
      },
      data,
    });
  }

  async delete(orderEvent: OrderEvent): Promise<void> {
    await this.prisma.orderEvent.delete({
      where: {
        id: orderEvent.id.toString(),
      },
    });
  }

  async create(orderEvent: OrderEvent): Promise<void> {
    const data = PrismaOrderEventMapper.toPrisma(orderEvent);

    await this.prisma.orderEvent.create({
      data,
    });
  }
}
