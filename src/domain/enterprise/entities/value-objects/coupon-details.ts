import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

import { CouponType } from '../coupon';
import { ModelName } from './model-name';

export interface CouponDetailsProps {
  couponId: UniqueEntityID;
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
  companyId?: UniqueEntityID | null;
  company?: ModelName | null;
  createdAt: Date;
  updatedAt?: Date;
  deletedAt?: Date | null;
  users: ModelName[];
  categories: ModelName[];
  products: ModelName[];
}

export class CouponDetails extends ValueObject<CouponDetailsProps> {
  get couponId() {
    return this.props.couponId;
  }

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

  get companyId() {
    return this.props.companyId;
  }

  get company() {
    return this.props.company;
  }

  get users() {
    return this.props.users;
  }

  get categories() {
    return this.props.categories;
  }

  get products() {
    return this.props.products;
  }

  static create(props: CouponDetailsProps) {
    return new CouponDetails(props);
  }
}
