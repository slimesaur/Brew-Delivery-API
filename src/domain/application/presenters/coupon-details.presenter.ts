import { CouponDetails } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(coupon: CouponDetails) {
    return {
      id: coupon.couponId.toString(),
      name: coupon.get('name'),
      code: coupon.get('code'),
      active: coupon.get('active'),
      type: coupon.get('type'),
      description: coupon.get('description'),
      fixed_value: coupon.get('fixedValue').float,
      percentage_value: coupon.get('percentageValue'),
      is_percentage: coupon.get('isPercentage'),
      is_fixed: coupon.get('isFixed'),
      is_single_use: coupon.get('isSingleUse'),
      limit_of_uses: coupon.get('limitOfUses'),
      total_of_used: coupon.get('totalOfUsed'),
      minimum_order_value: coupon.get('minimumOrderValue').float,
      minimum_orders: coupon.get('minimumOrders'),
      max_discount: coupon.get('maxDiscount').float,
      expires_at: coupon.get('expiresAt'),
      created_at: coupon.get('createdAt'),
      updated_at: coupon.get('updatedAt'),
      deleted_at: coupon.get('deletedAt'),
      users: coupon.users.map((u) => ({
        id: u.id.toString(),
        name: u.name,
      })),
      categories: coupon.categories.map((c) => ({
        id: c.id.toString(),
        name: c.name,
      })),
      products: coupon.products.map((p) => ({
        id: p.id.toString(),
        name: p.name,
      })),
    };
  }
}

export const CouponDetailsPresenter = { Presenter, Model: CouponDetails };
