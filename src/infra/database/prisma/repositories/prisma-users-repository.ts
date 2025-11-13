import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CompanyUserMetricsRepository,
  PaginatedUserResult,
  PaginationUserParams,
  UsersRepository,
} from '@/domain/application/repositories';
import { User } from '@/domain/enterprise/entities/user';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaUserMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

interface CustomUserWhereInput extends Prisma.UserWhereInput {
  search?: any;
  metrics?: any;
}

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(
    private prisma: PrismaService,
    private companyUserMetricsRepository: CompanyUserMetricsRepository,
  ) {}

  async findByEmail(email: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (!user) {
      return null;
    }

    return new PrismaUserMapper().toDomain(user);
  }

  async findById(id: string): Promise<User | null> {
    const user = await this.prisma.user.findUnique({
      where: {
        id,
      },
    });

    if (!user) {
      return null;
    }

    return new PrismaUserMapper().toDomain(user);
  }

  async findMany(params: PaginationUserParams): Promise<PaginatedUserResult> {
    const pagination = new PaginationParams(params);

    const { page, limit, search, filter, sort, company } = pagination;

    const isCustomer = String(filter?.role)?.match('customer');

    if (isCustomer && company) {
      return this.findManyCustomersWithMetrics(params);
    }

    const where = await applyFilters<CustomUserWhereInput>({
      appliedFiltersInput: {
        search: search,
        name: filter?.name,
        email: filter?.email,
        phone: filter?.phone,
        is_admin:
          filter?.role && !!String(filter?.role)?.match('admin')
            ? true
            : undefined,
        is_employee:
          filter?.role && !!String(filter?.role)?.match('employee')
            ? true
            : undefined,
        document: String(filter?.document).replace(/\D/g, ''),
        company_id: isCustomer ? undefined : company,
        is_blocked: !!filter?.desactive ? true : false,
        metrics: isCustomer && company,
        last_purchase_date: sort?.lastPurchaseDate,
      },
      availableFilters: {
        search: async (searchParam) => ({
          OR: [
            {
              name: {
                contains: searchParam.filter as string,
                mode: 'insensitive',
              },
            },
            {
              email: {
                contains: searchParam.filter as string,
                mode: 'insensitive',
              },
            },
            {
              phone: {
                contains: searchParam.filter as string,
                mode: 'insensitive',
              },
            },
            {
              document: {
                contains: searchParam.filter as string,
              },
            },
          ],
        }),
        is_blocked: async (is_blocked) => ({
          AND: [
            {
              is_blocked: is_blocked.filter as boolean,
            },
          ],
        }),
        document: async (document) => ({
          OR: [
            {
              document: {
                contains: document.filter as string,
              },
            },
          ],
        }),
        name: async (name) => ({
          OR: [
            {
              name: {
                contains: name.filter as string,
                mode: 'insensitive',
              },
            },
          ],
        }),
        email: async (email) => ({
          OR: [
            {
              email: {
                contains: email.filter as string,
                mode: 'insensitive',
              },
            },
          ],
        }),
        phone: async (phone) => ({
          OR: [
            {
              phone: {
                contains: phone.filter as string,
                mode: 'insensitive',
              },
            },
          ],
        }),
        is_admin: async (is_admin) => ({
          OR: [
            {
              is_admin: !!is_admin.filter,
            },
          ],
        }),
        is_employee: async (is_employee) => ({
          OR: [
            {
              is_employee: !!is_employee.filter,
            },
          ],
        }),
        company_id: async (company) => ({
          AND: [
            {
              company_id: company.filter as string,
            },
          ],
        }),
        last_purchase_date: async () => ({
          AND: [
            {
              last_purchase_date: { not: null },
            },
          ],
        }),
        metrics: async () => ({
          AND: {
            last_purchase_date: sort?.lastPurchaseDate
              ? { not: null }
              : undefined,
          },
        }),
      },
    });

    const users = await this.prisma.user.findMany({
      where: where,
      skip: (page - 1) * limit,
      orderBy: {
        name: sort?.name,
        phone: sort?.phone,
        email: sort?.email,
        total_purchases: sort?.totalPurchases,
        total_orders: sort?.totalOrders,
        last_purchase_date: sort?.lastPurchaseDate,
        average_ticket: sort?.averageTicket,
      },
      take: limit,
    });

    const total = await this.prisma.user.count({
      where,
    });

    const mapper = new PrismaUserMapper();

    return new PaginatedResult({
      total,
      data: users.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async create(user: User): Promise<void> {
    const data = new PrismaUserMapper().toPrisma(user);

    await this.prisma.user.create({
      data,
    });
  }

  async save(user: User): Promise<void> {
    const data = new PrismaUserMapper().toPrisma(user, true);

    await this.prisma.user.update({
      where: {
        id: user.id.toString(),
      },
      data,
    });
  }

  async delete(user: User): Promise<void> {
    await this.prisma.user.delete({
      where: {
        id: user.id.toString(),
      },
    });
  }

  private async findManyCustomersWithMetrics(
    params: PaginationUserParams,
  ): Promise<PaginatedUserResult> {
    const pagination = new PaginationParams(params);
    const { page, limit, filter, sort, company } = pagination;

    const metrics = await this.companyUserMetricsRepository.findMany({
      company,
      page,
      limit,
      sort: {
        averageTicket: sort?.averageTicket,
        lastPurchaseDate: sort?.lastPurchaseDate,
        totalOrders: sort?.totalOrders,
        totalPurchases: sort?.totalPurchases,
        userEmail: sort?.email,
        userName: sort?.name,
        userPhone: sort?.phone,
      },
      filter: {
        userId: undefined,
        companyId: company,
        totalOrdersMin: undefined,
        totalOrdersMax: undefined,
        totalPurchasesMin: undefined,
        totalPurchasesMax: undefined,
        averageTicketMin: undefined,
        averageTicketMax: undefined,
        lastPurchaseDateFrom: undefined,
        lastPurchaseDateTo: undefined,
        userName: filter?.name,
        userPhone: filter?.phone,
        userEmail: filter?.email,
        userDocument: filter?.document,
      },
    });

    const userIds = metrics.data.map((m) => m.userId.toString());

    if (!userIds.length) {
      return new PaginatedResult({
        total: 0,
        data: [],
        limit,
        page,
      });
    }

    const users = await this.prisma.user.findMany({
      where: {
        id: { in: userIds },
      },
    });

    const mapper = new PrismaUserMapper();

    const usersWithMetrics = metrics.data.map((metric) => {
      const user = users.find((u) => u.id === metric.get('userId').toString())!;

      const parsed = mapper.toDomain(user);

      parsed.props.companyMetrics = metric;

      return parsed;
    });

    return new PaginatedResult({
      total: metrics.total,
      data: usersWithMetrics,
      limit,
      page,
    });
  }
}
