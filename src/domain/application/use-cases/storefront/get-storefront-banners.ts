import { Either, right } from '@/core/either';
import { Banner } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { BannersRepository } from '../../repositories';

type GetStorefrontBannersUseCaseResponse = Either<null, { banners: Banner[] }>;

@Injectable()
export class GetStorefrontBannersUseCase {
  constructor(private bannersRepository: BannersRepository) {}

  async execute(): Promise<GetStorefrontBannersUseCaseResponse> {
    const result = await this.bannersRepository.findMany({
      limit: 100,
      filter: { desactive: false },
    });

    return right({ banners: result.data });
  }
}
