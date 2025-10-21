import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  CouponDetails,
  CouponDetailsProps,
} from '@/domain/enterprise/entities';
import { ModelName } from '@/domain/enterprise/entities/value-objects/model-name';
import { Category, Coupon, ProductTemplate } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

interface RawCouponDetails extends Coupon {
  products: ProductTemplate[];
  categories: Category[];
  users: { id: string; name: string }[];
  company: { id: string; name: string } | null;
}

export class PrismaCouponDetailMapper extends Mapper<
  CouponDetails,
  RawCouponDetails,
  never
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'couponId',
      prismaKey: 'id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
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

  toDomain(raw: RawCouponDetails): CouponDetails {
    const props = {} as CouponDetailsProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    props.users = raw.users.map((u) =>
      ModelName.create({
        id: new UniqueEntityID(u.id),
        name: u.name,
      }),
    );

    props.categories = raw.categories.map((c) =>
      ModelName.create({
        id: new UniqueEntityID(c.id),
        name: c.name,
      }),
    );

    props.products = raw.products.map((p) =>
      ModelName.create({
        id: new UniqueEntityID(p.id),
        name: p.name,
      }),
    );

    props.company = raw.company
      ? ModelName.create({
          id: new UniqueEntityID(raw.company.id),
          name: raw.company.name,
        })
      : null;

    return CouponDetails.create(props);
  }
}
