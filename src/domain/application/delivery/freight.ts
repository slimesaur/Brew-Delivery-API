import { Either } from '@/core/either';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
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

export type WebHookResponse = Promise<
  Either<BadFormattedError | ResourceNotFoundError, Order>
>;

export abstract class Freight {
  abstract request(order: Order, company: Company): Promise<Order>;
  abstract webhook(payload: unknown): WebHookResponse;
}
