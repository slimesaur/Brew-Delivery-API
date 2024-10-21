import { WatchedList } from '@/core/entities/watched-list';

import { OrderEvent } from './order-event';

export class OrderEventList extends WatchedList<OrderEvent> {
  compareItems(a: OrderEvent, b: OrderEvent): boolean {
    const aId = a.get('externalId');
    const bId = b.get('externalId');

    if (aId && bId) {
      return aId === bId;
    }

    return a.id.equals(b.id);
  }
}
