import { AggregateRoot } from '@/core/entities/aggregate-root';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { CouponUserList } from './coupon-user-list';
import { CouponCategoryList } from './coupon-category-list';
import { CouponProductList } from './coupon-product-list';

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
  userIds?: UniqueEntityID[];
  categoryIds?: UniqueEntityID[];
  productIds?: UniqueEntityID;
  expiresAt: Date;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  users: CouponUserList;
  categories: CouponCategoryList;
  products: CouponProductList;
}

export class Coupon extends AggregateRoot<CouponProps> {
  get name() {
    return this.props.name;
  }

  get code() {
    return this.props.code;
  }

  get active() {
    return this.props.active;
  }

  get type() {
    return this.props.type;
  }

  get description() {
    return this.props.description;
  }

  get fixedValue() {
    return this.props.fixedValue;
  }

  get percentageValue() {
    return this.props.percentageValue;
  }

  get isPercentage() {
    return this.props.isPercentage;
  }

  get isFixed() {
    return this.props.isFixed;
  }

  get isSingleUse() {
    return this.props.isSingleUse;
  }

  get limitOfUses() {
    return this.props.limitOfUses;
  }

  get totalOfUsed() {
    return this.props.totalOfUsed;
  }

  get minimumOrderValue() {
    return this.props.minimumOrderValue;
  }

  get minimumOrders() {
    return this.props.minimumOrders;
  }

  get maxDiscount() {
    return this.props.maxDiscount;
  }

  get userIds() {
    return this.props.userIds;
  }

  get categoryIds() {
    return this.props.categoryIds;
  }

  get productIds() {
    return this.props.productIds;
  }

  get expiresAt() {
    return this.props.expiresAt;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get deletedAt() {
    return this.props.deletedAt;
  }

  static create(
    props: Optional<CouponProps, 'createdAt'>,
    id?: UniqueEntityID,
  ): Coupon {
    const coupon = new Coupon(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return coupon;
  }
}
