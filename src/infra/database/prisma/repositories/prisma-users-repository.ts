import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  PaginatedUserResult,
  PaginationUserParams,
  UsersRepository,
} from '@/domain/application/repositories/users-repository';
import { User } from '@/domain/enterprise/entities/user';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaUserMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

@Injectable()
export class PrismaUsersRepository implements UsersRepository {
  constructor(private prisma: PrismaService) {}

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

    const { page, limit, filter, sort, company } = pagination;

    const isCustomer = String(filter?.role)?.match('customer');

    const where = await applyFilters<Prisma.UserWhereInput>({
      appliedFiltersInput: {
        name: filter?.name,
        email: filter?.email,
        phone: filter?.phone,
        is_admin: filter?.role
          ? !!String(filter?.role)?.match('admin')
          : undefined,
        is_employee: filter?.role
          ? !!String(filter?.role)?.match('employee')
          : undefined,
        document: String(filter?.document).replace(/\D/g, ''),
        company_id: isCustomer ? undefined : company,
        is_blocked: !!filter?.desactive ? true : false,
      },
      availableFilters: {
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
              },
            },
          ],
        }),
        email: async (email) => ({
          OR: [
            {
              email: {
                contains: email.filter as string,
              },
            },
          ],
        }),
        phone: async (phone) => ({
          OR: [
            {
              phone: {
                contains: phone.filter as string,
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
      },
    });

    const orderBy: Prisma.UserOrderByWithRelationInput = {
      name: sort?.name,
      phone: sort?.phone,
      email: sort?.email,
    };

    if (isCustomer) {
      where.metrics = {
        some: { company_id: company },
      };
    } else {
      orderBy.total_purchases = sort?.totalPurchases;
      orderBy.last_purchase_date = sort?.lastPurchaseDate;
    }

    const users = await this.prisma.user.findMany({
      where: where,
      skip: (page - 1) * limit,
      orderBy,
      include: company
        ? {
            metrics: {
              where: {
                company_id: company as string,
              },
            },
          }
        : undefined,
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
}
