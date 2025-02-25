import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { User } from '../../enterprise/entities/user';

export type PaginationUserParams = PaginationParamsOptions<{
  role?: string;
  name?: string;
  phone?: string;
  email?: string;
  document?: string;
}>;
export type PaginatedUserResult = PaginatedResult<User>;

export abstract class UsersRepository {
  abstract findByEmail(email: string): Promise<User | null>;
  abstract findById(id: string): Promise<User | null>;
  abstract findMany(params: PaginationUserParams): Promise<PaginatedUserResult>;
  abstract create(user: User): Promise<void>;
  abstract save(user: User): Promise<void>;
}
