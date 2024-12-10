import { Either, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Banner } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { BannersRepository } from '../../repositories';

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
      attachmentId: resolveValue(
        attachmentId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      categoryId: resolveValue(
        categoryId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      subCategoryId: resolveValue(
        subCategoryId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
    });

    await this.bannersRepository.create(banner);

    return right({
      banner,
    });
  }
}
