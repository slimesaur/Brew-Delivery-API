import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { CouponType, OrderCoupon } from '@/domain/enterprise/entities';
import { OrderCoupon as PrismaOrderCoupon, Prisma } from '@prisma/client';

export class PrismaOrderCouponMapper {
  static toDomain(raw: PrismaOrderCoupon): OrderCoupon {
    return OrderCoupon.create(
      {
        orderId: new UniqueEntityID(raw.order_id),
        couponId: new UniqueEntityID(raw.id),
        type: raw.type as CouponType,
        appliedBy: new UniqueEntityID(raw.applied_by),
        total: new Amount({ amount: raw.total, isInteger: true }),
        createdAt: raw.created_at,
        couponCode: raw.coupon_code,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(coupon: OrderCoupon): Prisma.OrderCouponUncheckedCreateInput {
    return {
      id: coupon.id.toString(),
      order_id: coupon.get('orderId').toString(),
      coupon_id: coupon.get('couponId').toString(),
      coupon_code: coupon.get('couponCode') || '',
      type: coupon.get('type'),
      applied_by: coupon.get('appliedBy').toString(),
      total: coupon.get('total').integer,
      created_at: coupon.get('createdAt'),
    };
  }
}
