import { OrderLine as PrismaOrderLine, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderLine } from '@/domain/enterprise/entities';
import { Amount } from '@/core/entities/amount';

export class PrismaOrderLineMapper {
  static toDomain(raw: PrismaOrderLine): OrderLine {
    return OrderLine.create(
      {
        companyId: new UniqueEntityID(raw.company_id),
        orderId: new UniqueEntityID(raw.order_id),
        productId: new UniqueEntityID(raw.product_id),
        couponId: raw.coupon_id ? new UniqueEntityID(raw.coupon_id) : null,
        sku: raw.sku,
        name: raw.name,
        quantity: raw.quantity,
        unitPrice: new Amount({ amount: raw.unit_price }),
        subtotal: new Amount({ amount: raw.subtotal }),
        fixedDiscount: new Amount({ amount: raw.fixed_discount }),
        percentageDiscount: raw.percentage_discount,
        discount: new Amount({ amount: raw.discount }),
        total: new Amount({ amount: raw.total }),
        createdAt: raw.created_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(orderline: OrderLine): Prisma.OrderLineUncheckedCreateInput {
    return {
      id: orderline.id.toString(),
      company_id: orderline.companyId?.toString(),
      order_id: orderline.orderId?.toString(),
      product_id: orderline.productId?.toString(),
      coupon_id: orderline.couponId?.toString(),
      sku: orderline.sku,
      name: orderline.name,
      quantity: orderline.quantity,
      unit_price: orderline.unitPrice.integer,
      subtotal: orderline.subtotal.integer,
      fixed_discount: orderline.fixedDiscount.integer,
      percentage_discount: orderline.percentageDiscount,
      discount: orderline.discount.integer,
      total: orderline.total.integer,
      created_at: orderline.createdAt,
    };
  }
}
