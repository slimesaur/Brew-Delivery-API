import { DomainEvents } from '@/core/events/domain-events';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  OrdersRepository,
  PaginationOrderParams,
} from '@/domain/application/repositories/orders-repository';
import { Order } from '@/domain/enterprise/entities/order';
import { Injectable } from '@nestjs/common';

import { PrismaOrderMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaOrdersRepository implements OrdersRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Order | null> {
    const order = await this.prisma.order.findUnique({
      where: {
        id,
      },
      include: {
        events: true,
        lines: true,
        coupons: true,
        payments: true,
      },
    });

    if (!order) {
      return null;
    }

    return PrismaOrderMapper.toDomain(order);
  }

  async findByExternalId(externalId: string): Promise<Order | null> {
    const order = await this.prisma.order.findFirst({
      where: {
        external_id: externalId,
      },
      include: {
        events: true,
        lines: true,
        coupons: true,
        payments: true,
      },
    });

    if (!order) {
      return null;
    }

    return PrismaOrderMapper.toDomain(order);
  }

  async findByDeliveryId(deliveryId: string): Promise<Order | null> {
    const order = await this.prisma.order.findFirst({
      where: {
        delivery_id: deliveryId,
      },
      include: {
        events: true,
        lines: true,
        coupons: true,
        payments: true,
      },
    });

    if (!order) {
      return null;
    }

    return PrismaOrderMapper.toDomain(order);
  }

  async findMany(params: PaginationOrderParams) {
    const { limit, page } = new PaginationParams(params);
    const orders = await this.prisma.order.findMany({});

    const total = await this.prisma.order.count();

    return new PaginatedResult({
      total,
      data: orders.map(PrismaOrderMapper.toDomain),
      limit: limit,
      page: page,
    });
  }

  async save(order: Order): Promise<void> {
    const data = PrismaOrderMapper.toPrisma(order);

    await this.prisma.order.update({
      where: {
        id: order.id.toString(),
      },
      data,
    });

    DomainEvents.dispatchEventsForEntity(order.id);
  }

  async delete(order: Order): Promise<void> {
    await this.prisma.order.delete({
      where: {
        id: order.id.toString(),
      },
    });
  }

  async create(order: Order): Promise<void> {
    const data = PrismaOrderMapper.toPrisma(order, true);

    await this.prisma.order.create({
      data,
    });

    DomainEvents.dispatchEventsForEntity(order.id);
  }
}
