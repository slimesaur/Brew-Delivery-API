import { Either } from '@/core/either';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import { Company, Order } from '@/domain/enterprise/entities';

export const enum DeliveryServiceStatus {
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

export abstract class DeliveryService {
  abstract request(order: Order, company: Company): Promise<Order>;
  abstract webhook(
    headers: Record<string, string>,
    queryParams: Record<string, string>,
    body: any,
    rawBody: Buffer | undefined,
  ): WebHookResponse;
}
