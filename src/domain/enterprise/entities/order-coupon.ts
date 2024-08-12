import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface OrderCouponProps {
  orderId: UniqueEntityID;
  couponId: UniqueEntityID;
  type: 'CART' | 'SHIPPING';
  appliedBy: UniqueEntityID;
  total: Amount;
  createdAt: Date;
}

export class OrderCoupon extends Entity<OrderCouponProps> {
  get couponId() {
    return this.props.couponId;
  }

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
