import { Order, OrderEvent } from '../../enterprise/entities';

export abstract class OrderEventNotification {
  abstract notify(order: Order, event: OrderEvent): Promise<void>;
}
