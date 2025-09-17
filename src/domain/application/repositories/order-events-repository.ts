import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { OrderEvent } from '../../enterprise/entities';

export enum OrderEventFilters {
  pending_events = 'pendingEvents',
  order_id = 'orderId',
}

export enum OrderEventSort {
  created_at = 'createdAt',
}

export type PaginationOrderEventParams = PaginationParamsOptions<
  OrderEventFilters,
  OrderEventSort
>;
export type PaginatedOrderEventResult = PaginatedResult<OrderEvent>;

export abstract class OrderEventsRepository {
  abstract findMany(
    params: PaginationOrderEventParams,
  ): Promise<PaginatedOrderEventResult>;
  abstract findById(id: string): Promise<OrderEvent | null>;
  abstract findByExternalId(externalId: string): Promise<OrderEvent | null>;
  abstract create(orderEvent: OrderEvent): Promise<void>;
  abstract save(orderEvent: OrderEvent): Promise<void>;
  abstract delete(orderEvent: OrderEvent): Promise<void>;
}
