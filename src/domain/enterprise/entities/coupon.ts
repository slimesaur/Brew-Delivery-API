import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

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
  fixedValue: number;
  percentageValue: number;
  isPercentage: boolean;
  isFixed: boolean;
  isSingleUse: boolean;
  limitOfUses: number;
  totalOfUsed: number;
  minimumOrderValue: number;
  minimumOrders: number;
  userIds?: UniqueEntityID[];
  categoryIds?: UniqueEntityID[];
  productIds?: UniqueEntityID;
  expiresAt: Date;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
}

export class Coupon extends Entity<CouponProps> {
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
