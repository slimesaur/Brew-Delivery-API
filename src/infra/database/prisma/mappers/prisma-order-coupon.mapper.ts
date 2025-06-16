import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderCoupon, OrderCouponProps } from '@/domain/enterprise/entities';
import { OrderCoupon as PrismaOrderCoupon, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaOrderCouponMapper extends Mapper<
  OrderCoupon,
  PrismaOrderCoupon,
  Prisma.OrderCouponUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'orderId',
      prismaKey: 'order_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'couponId',
      prismaKey: 'coupon_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    { domainKey: 'couponCode', prismaKey: 'coupon_code', defaultPrisma: '' },
    { domainKey: 'type', prismaKey: 'type' },
    {
      domainKey: 'appliedBy',
      prismaKey: 'applied_by',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'total',
      prismaKey: 'total',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
  ];

  toDomain(raw: PrismaOrderCoupon): OrderCoupon {
    const props = {} as OrderCouponProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return OrderCoupon.create(props, new UniqueEntityID(raw.id));
  }
}
