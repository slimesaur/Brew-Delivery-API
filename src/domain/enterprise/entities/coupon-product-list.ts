import { WatchedList } from '@/core/entities/watched-list';

import { CouponProduct } from './coupon-product';

export class CouponProductList extends WatchedList<CouponProduct> {
  compareItems(a: CouponProduct, b: CouponProduct): boolean {
    return a.props.productId.equals(b.props.productId);
  }

  toJSON() {
    return this.getItems().map((item) => item.toJSON());
  }
}
