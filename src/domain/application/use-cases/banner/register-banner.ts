import { Injectable } from '@nestjs/common';

import { Either, right } from '@/core/either';
import { Banner } from '@/domain/enterprise/entities';

import { BannersRepository } from '../../repositories';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

interface RegisterBannerUseCaseRequest {
  name: string;
  sequence: number;
  attachmentId?: string;
  categoryId?: string;
  subCategoryId?: string;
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
    sequence,
    attachmentId,
    categoryId,
    subCategoryId,
  }: RegisterBannerUseCaseRequest): Promise<RegisterBannerUseCaseResponse> {
    const banner = Banner.create({
      name,
      sequence,
      attachmentId: attachmentId ? new UniqueEntityID(attachmentId) : undefined,
      categoryId: categoryId ? new UniqueEntityID(categoryId) : undefined,
      subCategoryId: subCategoryId
        ? new UniqueEntityID(subCategoryId)
        : undefined,
    });

    await this.bannersRepository.create(banner);

    return right({
      banner,
    });
  }
}
