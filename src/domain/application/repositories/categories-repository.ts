import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Category, CategoryDetails } from '../../enterprise/entities';

export type PaginationCategoryParams = PaginationParamsOptions<'', ''>;
export type PaginatedCategoryResult = PaginatedResult<CategoryDetails>;

export abstract class CategoriesRepository {
  abstract findById(id: string): Promise<Category | null>;
  abstract findMany(
    params: PaginationCategoryParams,
  ): Promise<PaginatedCategoryResult>;
  abstract create(category: Category): Promise<void>;
  abstract save(category: Category): Promise<void>;
  abstract delete(category: Category): Promise<void>;
}
