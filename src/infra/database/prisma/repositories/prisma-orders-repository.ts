import { DomainEvents } from '@/core/events/domain-events';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  OrdersRepository,
  PaginationOrderParams,
} from '@/domain/application/repositories/orders-repository';
import { Order } from '@/domain/enterprise/entities/order';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaOrderMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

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

    return new PrismaOrderMapper().toDomain(order);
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

    return new PrismaOrderMapper().toDomain(order);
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

    return new PrismaOrderMapper().toDomain(order);
  }

  async findMany(params: PaginationOrderParams) {
    const { limit, page, filter, company } = new PaginationParams(params);

    const where = await applyFilters<Prisma.OrderWhereInput>({
      appliedFiltersInput: {
        coupons: filter?.coupon,
        display_id: filter?.displayId,
        company: company,
        client_name: filter?.clientName,
        id: filter?.id,
      },
      availableFilters: {
        company: async (company) => ({
          AND: [
            {
              company_id: company.filter as string,
            },
          ],
        }),
        id: async (id) => ({
          AND: [
            {
              id: id.filter as string,
            },
          ],
        }),
        coupons: async (coupon) => ({
          OR: [
            {
              coupons: {
                some: {
                  coupon_id: coupon.filter as string,
                },
              },
            },
          ],
        }),
        display_id: async (displayId) => ({
          OR: [
            {
              display_id: {
                contains: displayId.filter as string,
                mode: 'insensitive',
              },
            },
          ],
        }),
        client_name: async (clientName) => ({
          OR: [
            {
              client_name: {
                contains: clientName.filter as string,
                mode: 'insensitive',
              },
            },
          ],
        }),
      },
    });

    const orders = await this.prisma.order.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { created_at: 'desc' },
      include: {
        lines: true,
        coupons: true,
        payments: true,
        events: true,
      },
    });

    const total = await this.prisma.order.count({ where });

    const mapper = new PrismaOrderMapper();

    return new PaginatedResult({
      total,
      data: orders.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async save(order: Order): Promise<void> {
    const data = new PrismaOrderMapper().toPrisma(order, true);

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
    const data = new PrismaOrderMapper().toPrisma(order);

    await this.prisma.order.create({
      data,
    });

    DomainEvents.dispatchEventsForEntity(order.id);
  }
}
