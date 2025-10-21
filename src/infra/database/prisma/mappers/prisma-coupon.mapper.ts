import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Coupon, CouponProps } from '@/domain/enterprise/entities';
import { Coupon as PrismaCoupon, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaCouponMapper extends Mapper<
  Coupon,
  PrismaCoupon,
  Prisma.CouponUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'code', prismaKey: 'code' },
    { domainKey: 'active', prismaKey: 'active' },
    { domainKey: 'type', prismaKey: 'type' },
    { domainKey: 'description', prismaKey: 'description' },
    {
      domainKey: 'fixedValue',
      prismaKey: 'fixed_value',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'percentageValue', prismaKey: 'percentage_value' },
    { domainKey: 'isPercentage', prismaKey: 'is_percentage' },
    { domainKey: 'isFixed', prismaKey: 'is_fixed' },
    { domainKey: 'isSingleUse', prismaKey: 'is_single_use' },
    { domainKey: 'limitOfUses', prismaKey: 'limit_of_uses' },
    { domainKey: 'totalOfUsed', prismaKey: 'total_of_used' },
    {
      domainKey: 'minimumOrderValue',
      prismaKey: 'minimum_order_value',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'minimumOrders', prismaKey: 'minimum_orders' },
    {
      domainKey: 'maxDiscount',
      prismaKey: 'max_discount',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'expiresAt', prismaKey: 'expires_at' },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) => (value ? new UniqueEntityID(value) : null),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
  ];

  toDomain(raw: PrismaCoupon): Coupon {
    const props = {} as CouponProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Coupon.create(props, new UniqueEntityID(raw.id));
  }
}
