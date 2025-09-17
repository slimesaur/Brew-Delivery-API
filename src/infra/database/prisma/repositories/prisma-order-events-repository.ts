import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  OrderEventsRepository,
  PaginationOrderEventParams,
} from '@/domain/application/repositories/order-events-repository';
import { OrderEvent } from '@/domain/enterprise/entities/order-event';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaOrderEventMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

@Injectable()
export class PrismaOrderEventsRepository implements OrderEventsRepository {
  constructor(private prisma: PrismaService) {}

  async findMany(params: PaginationOrderEventParams) {
    const { limit, page, filter, company } = new PaginationParams(params);

    const where = await applyFilters<Prisma.OrderEventWhereInput>({
      appliedFiltersInput: {
        processed: !filter?.pendingEvents,
        order: company ? { company_id: company } : undefined,
        order_id: filter?.orderId,
      },
      availableFilters: {
        order: async (order) => ({
          AND: [
            {
              order: order.filter as Prisma.OrderWhereInput,
            },
          ],
        }),
        order_id: async (order) => ({
          AND: [
            {
              order_id: order.filter as string,
            },
          ],
        }),
        processed: async (processed) => ({
          AND: [
            {
              processed: processed.filter as boolean,
            },
          ],
        }),
      },
    });

    const events = await this.prisma.orderEvent.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { created_at: 'desc' },
      include: {
        order: true,
      },
    });

    const total = await this.prisma.orderEvent.count();

    const mapper = new PrismaOrderEventMapper();

    return new PaginatedResult({
      total,
      data: events.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async findById(id: string): Promise<OrderEvent | null> {
    const orderEvent = await this.prisma.orderEvent.findUnique({
      where: {
        id,
      },
    });

    if (!orderEvent) {
      return null;
    }

    return new PrismaOrderEventMapper().toDomain(orderEvent);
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

    return new PrismaOrderEventMapper().toDomain(orderEvent);
  }

  async save(orderEvent: OrderEvent): Promise<void> {
    const data = new PrismaOrderEventMapper().toPrisma(orderEvent, true);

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
    const data = new PrismaOrderEventMapper().toPrisma(orderEvent);

    await this.prisma.orderEvent.create({
      data,
    });
  }
}
