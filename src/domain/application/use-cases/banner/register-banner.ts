import { Injectable } from '@nestjs/common';

import { Either, right } from '@/core/either';
import { Banner } from '@/domain/enterprise/entities';

import { BannersRepository } from '../../repositories';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

interface RegisterBannerUseCaseRequest {
  name: string;
  description?: string;
  sequence?: number;
  parentId?: string;
  imageId?: string;
  selectedImageId?: string;
}

type RegisterBannerUseCaseResponse = Either<
  null,
  {
    banner: Banner;
  }
>;

@Injectable()
export class RegisterBannerUseCase {
  constructor(private bannersRepository: BannersRepository) {}

  async execute({
    name,
    imageId,
    selectedImageId,
    parentId,
  }: RegisterBannerUseCaseRequest): Promise<RegisterBannerUseCaseResponse> {
    const banner = Banner.create({
      name,
      imageId: imageId ? new UniqueEntityID(imageId) : undefined,
      selectedImageId: selectedImageId
        ? new UniqueEntityID(selectedImageId)
        : undefined,
      parentId: parentId ? new UniqueEntityID(parentId) : undefined,
    });

    await this.bannersRepository.create(banner);

    return right({
      banner,
    });
  }
}
