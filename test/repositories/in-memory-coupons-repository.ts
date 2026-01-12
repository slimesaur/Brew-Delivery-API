import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CouponsRepository,
  PaginationCouponParams,
} from '@/domain/application/repositories/coupons-repository';
import { Coupon, CouponDetails } from '@/domain/enterprise/entities';

export class InMemoryCouponsRepository implements CouponsRepository {
  public items: Coupon[] = [];

  async findMany(params: PaginationCouponParams) {
    const { limit, page, filter } = new PaginationParams(params);

    let filteredItems = this.items;

    // Filter by id
    if (filter?.id) {
      const ids = Array.isArray(filter.id) ? filter.id : [filter.id];
      filteredItems = filteredItems.filter((item) =>
        ids.some((id) => item.id.toString() === id),
      );
    }

    // Filter by name
    if (filter?.name) {
      filteredItems = filteredItems.filter((item) =>
        item.props.name
          .toLowerCase()
          .includes(String(filter.name).toLowerCase()),
      );
    }

    // Filter by company_id (includes company-specific + global coupons)
    if (filter?.companyId) {
      filteredItems = filteredItems.filter(
        (item) =>
          !item.props.companyId ||
          item.props.companyId.toString() === filter.companyId,
      );
    }

    const start = (page - 1) * limit;
    const end = start + limit;
    const data = filteredItems.slice(start, end);

    // Return CouponDetails
    const detailsData = data.map((coupon) =>
      CouponDetails.create({
        couponId: coupon.id,
        name: coupon.props.name,
        code: coupon.code,
        active: coupon.props.active,
        type: coupon.props.type,
        description: coupon.props.description,
        fixedValue: coupon.props.fixedValue,
        percentageValue: coupon.props.percentageValue,
        isPercentage: coupon.props.isPercentage,
        isFixed: coupon.props.isFixed,
        isSingleUse: coupon.props.isSingleUse,
        limitOfUses: coupon.props.limitOfUses,
        totalOfUsed: coupon.props.totalOfUsed,
        minimumOrderValue: coupon.props.minimumOrderValue,
        minimumOrders: coupon.props.minimumOrders,
        maxDiscount: coupon.props.maxDiscount,
        expiresAt: coupon.props.expiresAt,
        companyId: coupon.props.companyId,
        company: null,
        createdAt: coupon.props.createdAt,
        updatedAt: coupon.props.updatedAt,
        deletedAt: coupon.props.deletedAt,
        users: [],
        categories: [],
        products: [],
      }),
    );

    return new PaginatedResult({
      data: detailsData,
      total: filteredItems.length,
      limit: limit,
      page: page,
    });
  }

  async create(coupon: Coupon) {
    this.items.push(coupon);
  }

  async delete(coupon: Coupon): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(coupon.id));
  }

  async findById(id: string): Promise<Coupon | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async findByIdWithRelations(id: string): Promise<CouponDetails | null> {
    const coupon = await this.findById(id);

    if (!coupon) {
      return null;
    }

    return CouponDetails.create({
      couponId: coupon.id,
      name: coupon.props.name,
      code: coupon.code,
      active: coupon.props.active,
      type: coupon.props.type,
      description: coupon.props.description,
      fixedValue: coupon.props.fixedValue,
      percentageValue: coupon.props.percentageValue,
      isPercentage: coupon.props.isPercentage,
      isFixed: coupon.props.isFixed,
      isSingleUse: coupon.props.isSingleUse,
      limitOfUses: coupon.props.limitOfUses,
      totalOfUsed: coupon.props.totalOfUsed,
      minimumOrderValue: coupon.props.minimumOrderValue,
      minimumOrders: coupon.props.minimumOrders,
      maxDiscount: coupon.props.maxDiscount,
      expiresAt: coupon.props.expiresAt,
      companyId: coupon.props.companyId,
      company: null,
      createdAt: coupon.props.createdAt,
      updatedAt: coupon.props.updatedAt,
      deletedAt: coupon.props.deletedAt,
      users: [],
      categories: [],
      products: [],
    });
  }

  async save(coupon: Coupon): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(coupon.id) ? coupon : item,
    );
  }

  async updateUserReferences(
    _oldUserId: string,
    _newUserId: string,
  ): Promise<void> {
    // Implementation for user reference updates if needed
  }
}
