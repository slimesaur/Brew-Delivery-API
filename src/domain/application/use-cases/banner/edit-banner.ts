import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Banner } from '@/domain/enterprise/entities';

import { BannersRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  UploadAttachmentUseCase,
  DeleteAttachmentUseCase,
} from '../attachment';

interface EditBannerUseCaseRequest {
  bannerId: string;
  name?: string;
  sequence?: number;
  categoryId?: string | null;
  subCategoryId?: string | null;
  attachmentId?: null | string;
  fileName?: string;
  fileType?: string;
  file?: Buffer;
}

type EditBannerUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    banner: Banner;
  }
>;

@Injectable()
export class EditBannerUseCase {
  constructor(
    private bannersRepository: BannersRepository,
    private uploadAttachment: UploadAttachmentUseCase,
    private deleteAttachment: DeleteAttachmentUseCase,
  ) {}

  async execute({
    bannerId,
    name,
    categoryId,
    subCategoryId,
    sequence,
    attachmentId,
    ...file
  }: EditBannerUseCaseRequest): Promise<EditBannerUseCaseResponse> {
    const banner = await this.bannersRepository.findById(bannerId);

    if (!banner) {
      return left(new ResourceNotFoundError('id', bannerId));
    }

    if (file.file && file.fileName && file.fileType) {
      const attachment = await this.uploadAttachment.execute({
        attachmentId: banner.get('attachmentId')?.toString(),
        fileName: file.fileName,
        fileType: file.fileType,
        body: file.file,
      });

      if (attachment.isLeft()) {
        return left(attachment.value);
      }

      banner.update({
        attachmentId: attachment.value.attachment.id,
      });
    } else if (typeof attachmentId !== 'undefined') {
      const attachment = banner.get('attachmentId');

      if (attachment && attachment.toString() !== attachmentId) {
        await this.deleteAttachment.execute({
          attachmentId: attachment.toString(),
        });
      }
      banner.update({
        attachmentId: attachmentId ? new UniqueEntityID(attachmentId) : null,
      });
    }

    banner.update({
      name,
      sequence,
      categoryId:
        typeof categoryId === 'string'
          ? new UniqueEntityID(categoryId)
          : banner.get('categoryId'),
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
