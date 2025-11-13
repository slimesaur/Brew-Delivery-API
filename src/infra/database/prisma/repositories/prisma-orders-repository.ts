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

interface CustomOrderWhereInput extends Prisma.OrderWhereInput {
  invoice?: any;
  status?: any;
  date?: { start: any; end: any };
}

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

    const where = await applyFilters<CustomOrderWhereInput>({
      appliedFiltersInput: {
        coupons: filter?.coupon,
        display_id: filter?.displayId,
        company: company,
        client_name: filter?.clientName,
        client_id: filter?.clientId,
        id: filter?.id,
        invoice: filter?.invoice,
        status: filter?.status,
        date: {
          start: filter?.startDate,
          end: filter?.endDate,
        },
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
                  contains: {
                    coupon_code: coupon.filter as string,
                    mode: 'insensitive',
                  },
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
        client_id: async (clientId) => ({
          AND: [
            {
              client_id: clientId.filter as string,
            },
          ],
        }),
        invoice: async (invoiceFilter) => {
          const filters = (
            Array.isArray(invoiceFilter.filter)
              ? invoiceFilter.filter
              : [invoiceFilter.filter]
          ).map((f) => f.toUpperCase());

          const conditions: Prisma.OrderWhereInput[] = [];

          if (filters.includes('ALL')) {
            return {};
          }

          if (filters.includes('WITH')) {
            conditions.push({ invoice_id: { not: null } });
          }

          if (filters.includes('WITHOUT')) {
            conditions.push({ invoice_id: null });
          }

          const statusFilters = filters.filter((f) =>
            ['PENDING', 'PROCESSING', 'ISSUED', 'CANCELLED', 'ERROR'].includes(
              f,
            ),
          );
          if (statusFilters.length > 0) {
            conditions.push({ invoice_status: { in: statusFilters } });
          }

          return conditions.length > 0 ? { OR: conditions } : {};
        },
        status: async (statusFilter) => {
          const statuses = Array.isArray(statusFilter.filter)
            ? statusFilter.filter
            : [statusFilter.filter];

          return {
            status: { in: statuses },
          };
        },
        date: async (date) => {
          if (!date.filter) {
            return {};
          }

          const { start, end } = date.filter as {
            start?: string;
            end?: string;
          };

          const conditions: any = {};

          if (start) {
            conditions.gte = new Date(start);
          }

          if (end) {
            conditions.lte = new Date(end);
          }

          return conditions.gte || conditions.lte
            ? { created_at: conditions }
            : {};
        },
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

  async updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void> {
    await this.prisma.order.updateMany({
      where: { client_id: oldUserId },
      data: { client_id: newUserId },
    });

    await this.prisma.order.updateMany({
      where: { created_by: oldUserId },
      data: { created_by: newUserId },
    });

    await this.prisma.order.updateMany({
      where: { approved_by: oldUserId },
      data: { approved_by: newUserId },
    });

    await this.prisma.order.updateMany({
      where: { rejected_by: oldUserId },
      data: { rejected_by: newUserId },
    });

    await this.prisma.order.updateMany({
      where: { cancelled_by: oldUserId },
      data: { cancelled_by: newUserId },
    });

    await this.prisma.orderCoupon.updateMany({
      where: { applied_by: oldUserId },
      data: { applied_by: newUserId },
    });
  }
}
