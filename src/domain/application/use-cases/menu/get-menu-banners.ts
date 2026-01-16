import { Either, right } from '@/core/either';
import { Banner } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { BannersRepository } from '../../repositories';

type GetMenuBannersUseCaseResponse = Either<null, { banners: Banner[] }>;

@Injectable()
export class GetMenuBannersUseCase {
  constructor(private bannersRepository: BannersRepository) {}

  async execute(): Promise<GetMenuBannersUseCaseResponse> {
    const result = await this.bannersRepository.findMany({
      limit: 100,
      filter: { desactive: false },
    });

    return right({ banners: result.data });
  }
}
