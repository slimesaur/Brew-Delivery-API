import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Banner } from '@/domain/enterprise/entities';

import { BannersRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

interface EditBannerUseCaseRequest {
  bannerId: string;
  name?: string;
  sequence?: number;
  attachmentId?: string | null;
  categoryId?: string | null;
  subCategoryId?: string | null;
}

type EditBannerUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    banner: Banner;
  }
>;

@Injectable()
export class EditBannerUseCase {
  constructor(private bannersRepository: BannersRepository) {}

  async execute({
    bannerId,
    name,
    attachmentId,
    categoryId,
    subCategoryId,
    sequence,
  }: EditBannerUseCaseRequest): Promise<EditBannerUseCaseResponse> {
    const banner = await this.bannersRepository.findById(bannerId);

    if (!banner) {
      return left(new ResourceNotFoundError('id', bannerId));
    }

    banner.update({
      name,
      sequence,
      attachmentId:
        typeof attachmentId === 'string'
          ? new UniqueEntityID(attachmentId)
          : attachmentId,
      categoryId:
        typeof categoryId === 'string'
          ? new UniqueEntityID(categoryId)
          : banner.get('attachmentId'),
      subCategoryId:
        typeof subCategoryId === 'string'
          ? new UniqueEntityID(subCategoryId)
          : banner.get('subCategoryId'),
    });

    await this.bannersRepository.save(banner);

    return right({
      banner,
    });
  }
}
