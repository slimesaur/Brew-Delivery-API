import { AggregateRoot } from '@/core/entities/aggregate-root';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

import { CouponCategoryList } from './coupon-category-list';
import { CouponProductList } from './coupon-product-list';
import { CouponUserList } from './coupon-user-list';

export type CouponType =
  | 'FIXED'
  | 'PERCENTAGE'
  | 'FREE_SHIPPING'
  | 'PERCENT_SHIPPING'
  | 'FIXED_SHIPPING';

export interface CouponProps {
  name: string;
  code: string;
  active: boolean;
  type: CouponType;
  description: string;
  fixedValue: Amount;
  percentageValue: number;
  isPercentage: boolean;
  isFixed: boolean;
  isSingleUse: boolean;
  limitOfUses: number;
  totalOfUsed: number;
  minimumOrderValue: Amount;
  minimumOrders: number;
  maxDiscount: Amount;
  expiresAt: Date;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  users: CouponUserList;
  categories: CouponCategoryList;
  products: CouponProductList;
}

export class Coupon extends AggregateRoot<CouponProps> {
  static create(
    props: Optional<
      CouponProps,
      'createdAt' | 'users' | 'categories' | 'products'
    >,
    id?: UniqueEntityID,
  ): Coupon {
    const coupon = new Coupon(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
        users: props.users ?? new CouponUserList(),
        categories: props.categories ?? new CouponCategoryList(),
        products: props.products ?? new CouponProductList(),
      },
      id,
    );

    return coupon;
  }
}
