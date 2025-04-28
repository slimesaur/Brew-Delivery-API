import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderLine, OrderLineProps } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { OrderLine as PrismaOrderLine, Prisma } from '@prisma/client';

export class PrismaOrderLineMapper {
  static toDomain(raw: PrismaOrderLine): OrderLine {
    return OrderLine.create(
      {
        companyId: new UniqueEntityID(raw.company_id),
        orderId: new UniqueEntityID(raw.order_id),
        externalId: raw.external_id || undefined,
        productId: resolveValue(
          raw.product_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        couponId: resolveValue(
          raw.coupon_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        sku: raw.sku || undefined,
        ean: raw.ean || undefined,
        name: raw.name,
        quantity: raw.quantity,
        unitPrice: new Amount({ amount: raw.unit_price, isInteger: true }),
        subtotal: new Amount({ amount: raw.subtotal, isInteger: true }),
        fixedDiscount: new Amount({
          amount: raw.fixed_discount,
          isInteger: true,
        }),
        percentageDiscount: raw.percentage_discount,
        discount: new Amount({ amount: raw.discount, isInteger: true }),
        total: new Amount({ amount: raw.total, isInteger: true }),
        createdAt: raw.created_at,
        metadata: raw.meta as OrderLineProps['metadata'],
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(orderline: OrderLine): Prisma.OrderLineUncheckedCreateInput {
    return {
      id: orderline.id.toString(),
      external_id: orderline.get('externalId'),
      company_id: orderline.get('companyId')?.toString(),
      order_id: orderline.get('orderId')?.toString(),
      product_id: orderline.get('productId')?.toString() || null,
      coupon_id: orderline.get('couponId')?.toString() || null,
      sku: orderline.get('sku'),
      ean: orderline.get('ean'),
      name: orderline.get('name'),
      quantity: orderline.get('quantity'),
      unit_price: orderline.get('unitPrice').integer,
      subtotal: orderline.get('subtotal').integer,
      fixed_discount: orderline.get('fixedDiscount').integer,
      percentage_discount: orderline.get('percentageDiscount'),
      discount: orderline.get('discount').integer,
      total: orderline.get('total').integer,
      created_at: orderline.get('createdAt'),
      meta: orderline.get('metadata'),
    };
  }
}
