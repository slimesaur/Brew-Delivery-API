import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Ban } from '../../enterprise/entities';

export type PaginationBanParams = PaginationParamsOptions<'', ''>;
export type PaginatedBanResult = PaginatedResult<Ban>;

export abstract class BansRepository {
  abstract isBanned(...params: string[]): Promise<boolean>;
  abstract findById(id: string): Promise<Ban | null>;
  abstract findMany(params: PaginationBanParams): Promise<PaginatedBanResult>;
  abstract findByValue(value: string): Promise<Ban | null>;
  abstract create(ban: Ban): Promise<void>;
  abstract save(ban: Ban): Promise<void>;
  abstract delete(ban: Ban): Promise<void>;
  abstract updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void>;
}
