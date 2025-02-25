import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Company } from '../../enterprise/entities';

export type PaginationCompanyParams = PaginationParamsOptions<{
  cnpj?: string;
  name?: string;
  active?: string;
  id?: string;
}>;
export type PaginatedCompanyResult = PaginatedResult<Company>;

export interface FindManyNearbyParams {
  latitude: number;
  longitude: number;
  radius?: number;
}

export abstract class CompaniesRepository {
  abstract findById(id: string): Promise<Company | null>;
  abstract findByCnpj(cnpj: string): Promise<Company | null>;
  abstract findByFoodyToken(token: string): Promise<Company | null>;
  abstract findByIfoodId(id: string): Promise<Company | null>;
  abstract findManyNearby(params: FindManyNearbyParams): Promise<Company[]>;
  abstract findMany(
    params: PaginationCompanyParams,
  ): Promise<PaginatedCompanyResult>;
  abstract create(company: Company): Promise<void>;
  abstract save(company: Company): Promise<void>;
}
