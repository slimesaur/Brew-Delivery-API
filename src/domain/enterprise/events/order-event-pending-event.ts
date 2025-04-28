import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { DomainEvent } from '@/core/events/domain-event';

import { Order, OrderEvent } from '../entities';

export class OrderEventPendingEvent extends DomainEvent {
  public event: OrderEvent;
  public order: Order;

  constructor(order: Order, event: OrderEvent, json?: any) {
    super(json);
    this.order = order;
    this.event = event;
  }

  getEntityId(): UniqueEntityID {
    return this.event.get('orderId');
  }

  isEqual(value: OrderEventPendingEvent) {
    if (!(value instanceof OrderEventPendingEvent)) return false;

    return this.event.id.equals(value.event.id);
  }

  toJSON() {
    return {
      order: this.order,
      event: this.event,
    };
  }

  static fromJson(json: any): OrderEventPendingEvent {
    const order = Order.fromJSON(json.order);
    const event = OrderEvent.fromJSON(json.event);

    return new OrderEventPendingEvent(order, event, json);
  }
}
