import { WatchedList } from '@/core/entities/watched-list';

import { CouponUser } from './coupon-user';

export class CouponUserList extends WatchedList<CouponUser> {
  compareItems(a: CouponUser, b: CouponUser): boolean {
    return a.get('userId').equals(b.get('userId'));
  }

  toJSON() {
    return this.getItems().map((item) => item.toJSON());
  }
}
