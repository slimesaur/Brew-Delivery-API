import { WatchedList } from '@/core/entities/watched-list';

import { Payment } from './payment';

export class PaymentList extends WatchedList<Payment> {
  compareItems(a: Payment, b: Payment): boolean {
    return a.id.equals(b.id);
  }
}
