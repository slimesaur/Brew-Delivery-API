import { WatchedList } from '@/core/entities/watched-list';
import { OrderCoupon } from './order-coupon';

export class OrderCouponList extends WatchedList<OrderCoupon> {
  compareItems(a: OrderCoupon, b: OrderCoupon): boolean {
    return a.couponId.equals(b.couponId);
  }
}
