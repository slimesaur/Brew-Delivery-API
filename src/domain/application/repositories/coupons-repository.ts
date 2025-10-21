import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Coupon, CouponDetails } from '../../enterprise/entities';

export enum CouponFilters {
  name = 'name',
  id = 'id',
  company_id = 'companyId',
  code = 'code',
  type = 'type',
  active = 'active',
  desactive = 'desactive',
}

export enum CouponSort {
  name = 'name',
  code = 'code',
  created_at = 'createdAt',
  expires_at = 'expiresAt',
}

export type PaginationCouponParams = PaginationParamsOptions<
  CouponFilters,
  CouponSort
>;
export type PaginatedCouponResult = PaginatedResult<CouponDetails>;

export abstract class CouponsRepository {
  abstract findById(id: string): Promise<Coupon | null>;
  abstract findByIdWithRelations(id: string): Promise<CouponDetails | null>;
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
