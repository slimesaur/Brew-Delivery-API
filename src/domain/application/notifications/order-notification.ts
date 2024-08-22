import { Order } from '../../enterprise/entities/order';

export abstract class OrderNotification {
  abstract notify(order: Order): Promise<void>;
}
