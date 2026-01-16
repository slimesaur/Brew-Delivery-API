import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Menu, MenuDetails } from '../../enterprise/entities';

export enum MenuFilters {
  slug = 'slug',
  domain = 'domain',
  company_id = 'company_id',
  desactive = 'desactive',
}

export enum MenuSort {
  slug = 'slug',
  created_at = 'created_at',
}

export type PaginationMenuParams = PaginationParamsOptions<
  MenuFilters,
  MenuSort
>;
export type PaginatedMenuResult = PaginatedResult<MenuDetails>;

export interface FindByIdentifierParams {
  domain?: string;
  slug?: string;
  origin?: string;
}

export abstract class MenusRepository {
  abstract findById(id: string): Promise<Menu | null>;
  abstract findBySlug(slug: string): Promise<MenuDetails | null>;
  abstract findByDomain(domain: string): Promise<MenuDetails | null>;
  abstract findByOrigin(origin: string): Promise<MenuDetails | null>;
  abstract findByIdentifier(
    params: FindByIdentifierParams,
  ): Promise<MenuDetails | null>;
  abstract findGeneralConfig(): Promise<MenuDetails | null>;
  abstract findByCompanyId(companyId: string): Promise<MenuDetails | null>;
  abstract findMany(params: PaginationMenuParams): Promise<PaginatedMenuResult>;
  abstract create(menu: Menu): Promise<void>;
  abstract save(menu: Menu): Promise<void>;
  abstract delete(menu: Menu): Promise<void>;
}
