import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

export interface CouponUserProps {
  couponId: UniqueEntityID;
  userId: UniqueEntityID;
}

export class CouponUser extends Entity<CouponUserProps> {
  get couponId() {
    return this.props.couponId;
  }

  get userId() {
    return this.props.userId;
  }

  static create(props: CouponUserProps, id?: UniqueEntityID) {
    const model = new CouponUser(
      {
        ...props,
      },
      id,
    );

    return model;
  }
}
