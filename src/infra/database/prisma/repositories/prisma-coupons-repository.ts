import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CouponsRepository,
  PaginationCouponParams,
} from '@/domain/application/repositories/coupons-repository';
import { Coupon } from '@/domain/enterprise/entities/coupon';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaCouponDetailMapper, PrismaCouponMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

@Injectable()
export class PrismaCouponsRepository implements CouponsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Coupon | null> {
    const coupon = await this.prisma.coupon.findUnique({
      where: {
        id,
      },
    });

    if (!coupon) {
      return null;
    }

    return new PrismaCouponMapper().toDomain(coupon);
  }

  async findByIdWithRelations(id: string) {
    const coupon = await this.prisma.coupon.findUnique({
      where: {
        id,
      },
      include: {
        categories: true,
        products: true,
        users: {
          select: { id: true, name: true },
        },
        company: {
          select: { id: true, name: true },
        },
      },
    });

    if (!coupon) {
      return null;
    }

    return new PrismaCouponDetailMapper().toDomain(coupon);
  }

  async findMany(params: PaginationCouponParams) {
    const { limit, page, filter, sort, company } = new PaginationParams(params);

    const where = await applyFilters<Prisma.CouponWhereInput>({
      appliedFiltersInput: {
        name: filter?.name,
        id: filter?.id,
        company_id: filter?.companyId || company,
        active: filter?.active,
        deleted_at: filter?.desactive,
        code: filter?.code,
        type: filter?.type,
      },
      availableFilters: {
        name: async (name) => ({
          OR: [{ name: { contains: name.filter as string } }],
        }),
        code: async (code) => ({
          OR: [{ code: { contains: String(code.filter).toUpperCase() } }],
        }),
        type: async (type) => ({
          OR: [{ type: type.filter as Prisma.EnumCouponTypeFilter }],
        }),
        active: async (active) => ({
          active: Boolean(active.filter),
        }),
        deleted_at: async (deletedAt) => ({
          AND: [
            {
              deleted_at: deletedAt.filter
                ? {
                    not: null,
                  }
                : null,
            },
          ],
        }),
        id: async (id) => ({
          AND: [
            {
              id: Array.isArray(id.filter)
                ? { in: id.filter }
                : (id.filter as string),
            },
          ],
        }),
        company_id: async (company) => ({
          OR: [{ company_id: company.filter as string }, { company_id: null }],
        }),
      },
    });

    const coupons = await this.prisma.coupon.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: sort,
      include: {
        categories: true,
        products: true,
        users: {
          select: { id: true, name: true },
        },
        company: {
          select: { id: true, name: true },
        },
      },
    });

    const total = await this.prisma.coupon.count({ where });

    const mapper = new PrismaCouponDetailMapper();

    return new PaginatedResult({
      total,
      data: coupons.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async save(coupon: Coupon): Promise<void> {
    const data = new PrismaCouponMapper().toPrisma(coupon, true);

    await this.prisma.coupon.update({
      where: {
        id: coupon.id.toString(),
      },
      data,
    });
  }

  async delete(coupon: Coupon): Promise<void> {
    await this.prisma.coupon.delete({
      where: {
        id: coupon.id.toString(),
      },
    });
  }

  async create(coupon: Coupon): Promise<void> {
    const data = new PrismaCouponMapper().toPrisma(coupon);

    await this.prisma.coupon.create({
      data,
    });
  }

  async updateUserReferences(
    _oldUserId: string,
    _newUserId: string,
  ): Promise<void> {
    // Handle many-to-many relationship between coupons and users
    // This is complex and depends on how the coupon-user relationship is stored
    // For now, we'll add a placeholder that should be implemented based on actual schema
    // Note: In Prisma schema, coupons has users relationship as Coupon[]
    // This suggests there might be implicit many-to-many table
    // The actual implementation would depend on how this relationship is structured
    // Placeholder implementation - this would need to be adapted based on actual table structure
    // console.warn(
    // 'Coupon user reference updates not fully implemented - requires schema analysis',
    // );
  }
}
