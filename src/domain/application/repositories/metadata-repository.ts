import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Metadata } from '../../enterprise/entities/metadata';

export enum MetadataFilters {
  company_id = 'companyId',
  key = 'key',
  equal = 'equal',
  contains = 'contains',
  starts_with = 'startsWith',
  ends_with = 'endsWith',
  array_contains = 'arrayContains',
}

export enum MetadataSort {
  created_at = 'createdAt',
}

export type PaginationMetadataParams = PaginationParamsOptions<
  MetadataFilters,
  MetadataSort
>;

export abstract class MetadataRepository {
  abstract create(metadata: Metadata): Promise<void>;
  abstract findById(id: string): Promise<Metadata | null>;
  abstract find(
    code: string,
    provider: string,
    params?: PaginationMetadataParams,
  ): Promise<Metadata[]>;
  abstract delete(id: string | string[]): Promise<void>;
  abstract save(metadata: Metadata): Promise<void>;
}
