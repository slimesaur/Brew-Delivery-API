import { WatchedList } from '@/core/entities/watched-list';

import { OrderLine } from './order-line';

export class OrderLineList extends WatchedList<OrderLine> {
  compareItems(a: OrderLine, b: OrderLine): boolean {
    return a.id.equals(b.id);
  }
}
