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

  async findMany(params: PaginationCouponParams) {
    const { limit, page, filter, sort } = new PaginationParams(params);

    const where = await applyFilters<Prisma.CouponWhereInput>({
      appliedFiltersInput: {
        name: filter?.name,
        id: filter?.id,
      },
      availableFilters: {
        name: async (name) => ({
          OR: [{ name: { contains: name.filter as string } }],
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
}
