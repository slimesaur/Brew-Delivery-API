import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Storefront, StorefrontDetails } from '../../enterprise/entities';

export enum StorefrontFilters {
  slug = 'slug',
  domain = 'domain',
  company_id = 'company_id',
  desactive = 'desactive',
}

export enum StorefrontSort {
  slug = 'slug',
  created_at = 'created_at',
}

export type PaginationStorefrontParams = PaginationParamsOptions<
  StorefrontFilters,
  StorefrontSort
>;
export type PaginatedStorefrontResult = PaginatedResult<StorefrontDetails>;

export interface FindByIdentifierParams {
  domain?: string;
  slug?: string;
  origin?: string;
}

export abstract class StorefrontsRepository {
  abstract findById(id: string): Promise<Storefront | null>;
  abstract findBySlug(slug: string): Promise<StorefrontDetails | null>;
  abstract findByDomain(domain: string): Promise<StorefrontDetails | null>;
  abstract findByOrigin(origin: string): Promise<StorefrontDetails | null>;
  abstract findByIdentifier(
    params: FindByIdentifierParams,
  ): Promise<StorefrontDetails | null>;
  abstract findGeneralConfig(): Promise<StorefrontDetails | null>;
  abstract findByCompanyId(
    companyId: string,
  ): Promise<StorefrontDetails | null>;
  abstract findMany(
    params: PaginationStorefrontParams,
  ): Promise<PaginatedStorefrontResult>;
  abstract create(storefront: Storefront): Promise<void>;
  abstract save(storefront: Storefront): Promise<void>;
  abstract delete(storefront: Storefront): Promise<void>;
}
