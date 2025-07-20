import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderCoupon, OrderCouponProps } from '@/domain/enterprise/entities';
import { PrismaOrderCouponMapper } from '@/infra/database/prisma/mappers';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';
import { randomArrayElement } from 'test/utils/random-array-element';

export function makeOrderCoupon(
  override: Partial<OrderCouponProps> = {},
  id?: UniqueEntityID,
) {
  const coupon = OrderCoupon.create(
    {
      orderId: new UniqueEntityID(),
      couponId: new UniqueEntityID(),
      type: randomArrayElement([
        'FIXED',
        'PERCENTAGE',
        'FREE_SHIPPING',
        'PERCENT_SHIPPING',
        'FIXED_SHIPPING',
      ]),
      appliedBy: new UniqueEntityID(),
      total: new Amount({ amount: Number(faker.finance.amount()) }),
      ...override,
    },
    id,
  );

  return coupon;
}

@Injectable()
export class OrderFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaOrder(
    data: Partial<OrderCouponProps> = {},
  ): Promise<OrderCoupon> {
    const coupon = makeOrderCoupon(data);

    await this.prisma.orderCoupon.create({
      data: new PrismaOrderCouponMapper().toPrisma(coupon),
    });

    return coupon;
  }
}
