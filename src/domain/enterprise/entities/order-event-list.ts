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

  toJSON() {
    return this.getItems().map((item) => item.toJSON());
  }

  static fromJSON(json: any) {
    return new OrderEventList(
      json.map((item: any) => OrderEvent.fromJSON(item)),
    );
  }
}
