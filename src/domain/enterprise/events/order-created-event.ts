import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { DomainEvent } from '@/core/events/domain-event';

import { Order } from '../entities';

export class OrderCreatedEvent extends DomainEvent {
  public order: Order;

  constructor(order: Order, json?: any) {
    super(json);
    this.order = order;
  }

  getEntityId(): UniqueEntityID {
    return this.order.id;
  }

  isEqual(value: OrderCreatedEvent) {
    if (!(value instanceof OrderCreatedEvent)) return false;

    return this.order.id.equals(value.order.id);
  }

  toJSON() {
    return this.order;
  }

  static fromJson(json: any): OrderCreatedEvent {
    const order = Order.fromJSON(json);

    const event = new OrderCreatedEvent(order, json);

    return event;
  }
}
