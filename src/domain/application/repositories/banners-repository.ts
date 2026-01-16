import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { Banner } from '../../enterprise/entities';

export enum BannerFilters {
  desactive = 'desactive',
}

export type PaginationBannerParams = PaginationParamsOptions<BannerFilters, ''>;
export type PaginatedBannerResult = PaginatedResult<Banner>;

export abstract class BannersRepository {
  abstract findById(id: string): Promise<Banner | null>;
  abstract findMany(
    params: PaginationBannerParams,
  ): Promise<PaginatedBannerResult>;
  abstract create(banner: Banner): Promise<void>;
  abstract save(banner: Banner): Promise<void>;
  abstract delete(banner: Banner): Promise<void>;
}
