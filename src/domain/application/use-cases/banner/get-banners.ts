import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';

import {
  BannersRepository,
  PaginatedBannerResult,
  PaginationBannerParams,
} from '../../repositories';

type GetBannersUseCaseResponse = Either<null, PaginatedBannerResult>;

export class GetBannersUseCase {
  constructor(private bannersRepository: BannersRepository) {}

  async execute(
    params?: PaginationBannerParams,
  ): Promise<GetBannersUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const banners = await this.bannersRepository.findMany(pagination);

    return right(banners);
  }
}
