import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Category, CategoryDetails } from '../../enterprise/entities';

export enum CategoryFilters {
  name = 'name',
  parent_id = 'parentId',
  desactive = 'desactive',
}

export enum CategorySort {
  name = 'name',
  sequence = 'sequence',
}

export type PaginationCategoryParams = PaginationParamsOptions<
  CategoryFilters,
  CategorySort
>;
export type PaginatedCategoryResult = PaginatedResult<CategoryDetails>;

export abstract class CategoriesRepository {
  abstract findById(id: string): Promise<Category | null>;
  abstract findByName(name: string): Promise<Category | null>;
  abstract findManyByIds(ids: string[]): Promise<Category[]>;
  abstract findMany(
    params: PaginationCategoryParams,
  ): Promise<PaginatedCategoryResult>;
  abstract create(category: Category): Promise<void>;
  abstract save(category: Category): Promise<void>;
  abstract bulkUpdate(categories: Category[]): Promise<void>;
  abstract delete(category: Category): Promise<void>;
}
