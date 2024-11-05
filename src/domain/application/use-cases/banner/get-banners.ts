import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  BannersRepository,
  PaginatedBannerResult,
  PaginationBannerParams,
} from '../../repositories';

type GetBannersUseCaseResponse = Either<null, PaginatedBannerResult>;

@Injectable()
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
