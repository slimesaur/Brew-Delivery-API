import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Integration } from '../../enterprise/entities/integration';

export enum IntegrationFilters {
  company_id = 'companyId',
  provider = 'provider',
  status = 'status',
  external_id = 'externalId',
  deleted = 'deleted',
}

export enum IntegrationSort {
  created_at = 'createdAt',
  name = 'name',
  updated_at = 'updatedAt',
}

export type PaginationIntegrationParams = PaginationParamsOptions<
  IntegrationFilters,
  IntegrationSort
>;

export interface FindManyIntegrationsResult {
  integrations: Integration[];
  total: number;
}

export abstract class IntegrationRepository {
  abstract create(integration: Integration): Promise<void>;
  abstract findById(id: string): Promise<Integration | null>;
  abstract findByExternalId(
    externalId: string,
    provider: string,
  ): Promise<Integration | null>;
  abstract findByCompanyAndProvider(
    companyId: string,
    provider: string,
  ): Promise<Integration[]>;
  abstract findMany(
    params?: PaginationIntegrationParams,
  ): Promise<FindManyIntegrationsResult>;
  abstract save(integration: Integration): Promise<void>;
  abstract delete(id: string): Promise<void>;
  abstract softDelete(id: string): Promise<void>;
}
