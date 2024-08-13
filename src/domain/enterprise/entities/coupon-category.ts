import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

export interface CouponCategoryProps {
  couponId: UniqueEntityID;
  categoryId: UniqueEntityID;
}

export class CouponCategory extends Entity<CouponCategoryProps> {
  get couponId() {
    return this.props.couponId;
  }

  get categoryId() {
    return this.props.categoryId;
  }

  static create(props: CouponCategoryProps, id?: UniqueEntityID) {
    const model = new CouponCategory(
      {
        ...props,
      },
      id,
    );

    return model;
  }
}
