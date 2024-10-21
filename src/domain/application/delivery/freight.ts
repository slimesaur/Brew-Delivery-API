import { Company, Order } from '@/domain/enterprise/entities';

export const enum FreightStatus {
  open = 'open',
  ready = 'ready',
  dispatched = 'dispatched',
  accepted = 'accepted',
  onGoing = 'onGoing',
  delivered = 'delivered',
  closed = 'closed',
  cancelled = 'cancelled',
  rejected = 'rejected',
}

export abstract class Freight {
  abstract request(order: Order, company: Company): Promise<Order>;
}
