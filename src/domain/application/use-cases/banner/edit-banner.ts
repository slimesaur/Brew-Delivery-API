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
  attachmentId?: UniqueEntityID | null;
  categoryId?: UniqueEntityID | null;
  subCategoryId?: UniqueEntityID | null;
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
      return left(new ResourceNotFoundError());
    }

    banner.update({
      name: name || banner.get('name'),
      attachmentId:
        typeof attachmentId === 'string'
          ? new UniqueEntityID(attachmentId)
          : banner.get('attachmentId'),
      categoryId:
        typeof categoryId === 'string'
          ? new UniqueEntityID(categoryId)
          : banner.get('attachmentId'),
      subCategoryId:
        typeof subCategoryId === 'string'
          ? new UniqueEntityID(subCategoryId)
          : banner.get('subCategoryId'),
      sequence: sequence || banner.get('sequence'),
    });

    await this.bannersRepository.save(banner);

    return right({
      banner,
    });
  }
}
