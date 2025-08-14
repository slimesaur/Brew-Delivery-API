import { PaginatedResult } from '@/core/repositories/paginated-result';
import {
  CouponsRepository,
  PaginationCouponParams,
  PaginatedCouponResult,
} from '@/domain/application/repositories';
import { Coupon } from '@/domain/enterprise/entities';

export class InMemoryCouponsRepository implements CouponsRepository {
  public items: Coupon[] = [];

  async findById(id: string): Promise<Coupon | null> {
    const coupon = this.items.find((item) => item.id.toString() === id);
    return coupon || null;
  }

  async findMany(
    params: PaginationCouponParams,
  ): Promise<PaginatedCouponResult> {
    //

    return new PaginatedResult({
      data: [],
      limit: params.limit || 80,
      page: params.page || 1,
      total: 0,
    });
  }

  async create(coupon: Coupon): Promise<void> {
    this.items.push(coupon);
  }

  async save(coupon: Coupon): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id.equals(coupon.id));

    if (itemIndex >= 0) {
      this.items[itemIndex] = coupon;
    }
  }

  async delete(coupon: Coupon): Promise<void> {
    const itemIndex = this.items.findIndex((item) => item.id.equals(coupon.id));

    if (itemIndex >= 0) {
      this.items.splice(itemIndex, 1);
    }
  }

  async updateUserReferences(
    _oldUserId: string,
    _newUserId: string,
  ): Promise<void> {
    // Since this is a complex many-to-many relationship and we're in test mode,
    // we'll just log that this operation would happen in a real implementation
    // console.log(
    // `Would update coupon user references from ${oldUserId} to ${newUserId}`,
    // );
  }
}
