import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { User } from '../../enterprise/entities/user';

export enum UserFilters {
  role = 'role',
  name = 'name',
  phone = 'phone',
  email = 'email',
  document = 'document',
  desactive = 'desactive',
}

export enum UserSort {
  name = 'name',
  phone = 'phone',
  email = 'email',
  total_orders = 'totalOrders',
  average_ticket = 'averageTicket',
  total_purchases = 'totalPurchases',
  last_purchase_date = 'lastPurchaseDate',
}

export type PaginationUserParams = PaginationParamsOptions<
  UserFilters,
  UserSort
>;
export type PaginatedUserResult = PaginatedResult<User>;

export abstract class UsersRepository {
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;
  abstract findMany(params: PaginationUserParams): Promise<PaginatedUserResult>;
  abstract create(user: User): Promise<void>;
  abstract save(user: User): Promise<void>;
  abstract delete(user: User): Promise<void>;
}
