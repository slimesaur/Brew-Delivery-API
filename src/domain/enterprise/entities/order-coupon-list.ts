import { WatchedList } from '@/core/entities/watched-list';

import { OrderCoupon } from './order-coupon';

export class OrderCouponList extends WatchedList<OrderCoupon> {
  compareItems(a: OrderCoupon, b: OrderCoupon): boolean {
    return a.props.couponId.equals(b.props.couponId);
  }

  toJSON() {
    return this.getItems().map((item) => item.toJSON());
  }

  static fromJSON(json: any) {
    return new OrderCouponList(
      json.map((item: any) => OrderCoupon.fromJSON(item)),
    );
  }
}
