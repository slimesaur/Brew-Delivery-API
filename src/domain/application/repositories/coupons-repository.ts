import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Coupon, CouponDetails } from '../../enterprise/entities';

export enum CouponFilters {
  name = 'name',
  id = 'id',
}

export enum CouponSort {
  name = 'name',
}

export type PaginationCouponParams = PaginationParamsOptions<
  CouponFilters,
  CouponSort
>;
export type PaginatedCouponResult = PaginatedResult<CouponDetails>;

export abstract class CouponsRepository {
  abstract findById(id: string): Promise<Coupon | null>;
  abstract findMany(
    params: PaginationCouponParams,
  ): Promise<PaginatedCouponResult>;
  abstract create(coupon: Coupon): Promise<void>;
  abstract save(coupon: Coupon): Promise<void>;
  abstract delete(coupon: Coupon): Promise<void>;
  abstract updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void>;
}
