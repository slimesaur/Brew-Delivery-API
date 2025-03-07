import { OrderCoupon } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(orderCoupon: OrderCoupon) {
    return {
      id: orderCoupon.id.toString(),
      order_id: orderCoupon.get('orderId').toString(),
      coupon_code: orderCoupon.get('couponCode'),
      coupon_id: orderCoupon.get('couponId').toString(),
      type: orderCoupon.get('type'),
      applied_by: orderCoupon.get('appliedBy').toString(),
      total: orderCoupon.get('total').float,
      created_at: orderCoupon.get('createdAt'),
    };
  }
}

export const OrderCouponPresenter = { Presenter, Model: OrderCoupon };
