import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Order } from '../../enterprise/entities';

export enum OrderFilters {
  coupon = 'coupon',
  display_id = 'displayId',
  client_name = 'clientName',
  client_id = 'clientId',
  pending_events = 'pendingEvents',
  id = 'id',
  invoice = 'invoice',
  status = 'status',
  start_date = 'startDate',
  end_date = 'endDate',
}

export enum OrderSort {
  display_id = 'displayId',
  created_at = 'createdAt',
}

export type PaginationOrderParams = PaginationParamsOptions<
  OrderFilters,
  OrderSort
>;
export type PaginatedOrderResult = PaginatedResult<Order>;

export abstract class OrdersRepository {
  abstract findById(id: string): Promise<Order | null>;
  abstract findByExternalId(externalId: string): Promise<Order | null>;
  abstract findByDeliveryId(deliveryId: string): Promise<Order | null>;
  abstract findMany(
    params: PaginationOrderParams,
  ): Promise<PaginatedOrderResult>;
  abstract create(order: Order): Promise<void>;
  abstract save(order: Order): Promise<void>;
  abstract delete(order: Order): Promise<void>;
  abstract updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void>;
}
