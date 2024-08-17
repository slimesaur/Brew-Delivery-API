import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

export interface CouponProductProps {
  couponId: UniqueEntityID;
  productId: UniqueEntityID;
}

export class CouponProduct extends Entity<CouponProductProps> {
  static create(props: CouponProductProps, id?: UniqueEntityID) {
    const model = new CouponProduct(
      {
        ...props,
      },
      id,
    );

    return model;
  }
}
