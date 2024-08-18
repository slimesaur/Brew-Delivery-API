import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Banner } from '@/domain/enterprise/entities';

import { BannersRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface ToggleBannerUseCaseRequest {
  bannerId: string;
}

type ToggleBannerUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    banner: Banner;
  }
>;

@Injectable()
export class ToggleBannerUseCase {
  constructor(private bannersRepository: BannersRepository) {}

  async execute({
    bannerId,
  }: ToggleBannerUseCaseRequest): Promise<ToggleBannerUseCaseResponse> {
    const banner = await this.bannersRepository.findById(bannerId);

    if (!banner) {
      return left(new ResourceNotFoundError('id', bannerId));
    }

    banner.toggle();

    await this.bannersRepository.save(banner);

    return right({
      banner,
    });
  }
}
