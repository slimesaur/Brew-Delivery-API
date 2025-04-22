import { WatchedList } from '@/core/entities/watched-list';

import { CouponCategory } from './coupon-category';

export class CouponCategoryList extends WatchedList<CouponCategory> {
  compareItems(a: CouponCategory, b: CouponCategory): boolean {
    return a.props.categoryId.equals(b.props.categoryId);
  }

  toJSON() {
    return this.getItems().map((item) => item.toJSON());
  }
}
