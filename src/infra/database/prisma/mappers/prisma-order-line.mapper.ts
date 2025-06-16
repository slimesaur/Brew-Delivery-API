import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderLine, OrderLineProps } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { OrderLine as PrismaOrderLine, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaOrderLineMapper extends Mapper<
  OrderLine,
  PrismaOrderLine,
  Prisma.OrderLineUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'orderId',
      prismaKey: 'order_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'externalId',
      prismaKey: 'external_id',
      defaultDomain: undefined,
    },
    {
      domainKey: 'productId',
      prismaKey: 'product_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'couponId',
      prismaKey: 'coupon_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'sku', prismaKey: 'sku', defaultDomain: undefined },
    { domainKey: 'ean', prismaKey: 'ean', defaultDomain: undefined },
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'quantity', prismaKey: 'quantity' },
    {
      domainKey: 'unitPrice',
      prismaKey: 'unit_price',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'subtotal',
      prismaKey: 'subtotal',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'fixedDiscount',
      prismaKey: 'fixed_discount',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'percentageDiscount', prismaKey: 'percentage_discount' },
    {
      domainKey: 'discount',
      prismaKey: 'discount',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'total',
      prismaKey: 'total',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'metadata', prismaKey: 'meta' },
  ];

  toDomain(raw: PrismaOrderLine): OrderLine {
    const props = {} as OrderLineProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return OrderLine.create(props, new UniqueEntityID(raw.id));
  }
}
