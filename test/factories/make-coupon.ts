import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Coupon,
  CouponCategoryList,
  CouponProductList,
  CouponProps,
  CouponUserList,
} from '@/domain/enterprise/entities';
import { CouponType } from '@/domain/enterprise/entities/coupon';
import { PrismaCouponMapper } from '@/infra/database/prisma/mappers';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';
import { randomArrayElement } from 'test/utils/random-array-element';

export function makeCoupon(
  override: Partial<CouponProps> = {},
  id?: UniqueEntityID,
) {
  const type: CouponType =
    override?.type ||
    randomArrayElement([
      'FIXED',
      'PERCENTAGE',
      'FREE_SHIPPING',
      'PERCENT_SHIPPING',
      'FIXED_SHIPPING',
    ]);

  const coupon = Coupon.create(
    {
      name: faker.commerce.productName(),
      code: faker.string.alphanumeric(8).toUpperCase(),
      active: true,
      type,
      description: faker.commerce.productDescription(),
      fixedValue: new Amount({ amount: 1000, isInteger: true }),
      percentageValue: 10,
      isPercentage: type === 'PERCENTAGE',
      isFixed: type === 'FIXED',
      isSingleUse: false,
      limitOfUses: 100,
      totalOfUsed: 0,
      minimumOrderValue: new Amount({ amount: 0, isInteger: true }),
      minimumOrders: 0,
      maxDiscount: new Amount({ amount: 10000, isInteger: true }),
      expiresAt: faker.date.future(),
      companyId: undefined,
      users: new CouponUserList(),
      categories: new CouponCategoryList(),
      products: new CouponProductList(),
      ...override,
    },
    id,
  );

  return coupon;
}

@Injectable()
export class CouponFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaCoupon(data: Partial<CouponProps> = {}): Promise<Coupon> {
    const coupon = makeCoupon(data);

    await this.prisma.coupon.create({
      data: new PrismaCouponMapper().toPrisma(coupon),
    });

    return coupon;
  }
}
