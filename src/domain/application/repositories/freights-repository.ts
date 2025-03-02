import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Freight } from '../../enterprise/entities';

export enum FreightFilters {
  cnpj = 'cnpj',
  name = 'name',
  id = 'id',
}

export enum FreightSort {
  cnpj = 'cnpj',
  name = 'name',
}

export type PaginationFreightParams = PaginationParamsOptions<
  FreightFilters,
  FreightSort
>;
export type PaginatedFreightResult = PaginatedResult<Freight>;

export abstract class FreightsRepository {
  abstract findById(id: string): Promise<Freight | null>;
  abstract findByCompanyId(companyId?: string): Promise<Freight | null>;
  abstract findMany(
    params: PaginationFreightParams,
  ): Promise<PaginatedFreightResult>;
  abstract create(freight: Freight): Promise<void>;
  abstract save(freight: Freight): Promise<void>;
  abstract delete(freight: Freight): Promise<void>;
}
