import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { CouponType } from '@prisma/client';

export interface OrderCouponProps {
  orderId: UniqueEntityID;
  couponId: UniqueEntityID;
  couponCode?: string;
  type: CouponType;
  appliedBy: UniqueEntityID;
  total: Amount;
  createdAt: Date;
}

export class OrderCoupon extends Entity<OrderCouponProps> {
  static create(
    props: Optional<OrderCouponProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const coupon = new OrderCoupon(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return coupon;
  }
}
