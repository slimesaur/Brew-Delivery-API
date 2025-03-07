import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { DomainEvent } from '@/core/events/domain-event';

import { Order } from '../entities';

export class OrderChangeEvent implements DomainEvent {
  public ocurredAt: Date;
  public order: Order;

  constructor(order: Order) {
    this.order = order;
    this.ocurredAt = new Date();
  }

  getAggregateId(): UniqueEntityID {
    return this.order.id;
  }

  isEqual(value: OrderChangeEvent) {
    if (!this.order.id.equals(value.order.id)) return false;

    if (!(value instanceof OrderChangeEvent)) return false;

    return true;
  }
}
