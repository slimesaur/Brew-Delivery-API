import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { Banner } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { BannersRepository } from '../../repositories';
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
        attachmentId: resolveValue(
          attachmentId,
          null,
          (value) => new UniqueEntityID(value),
        ),
      });
    }

    banner.update({
      name,
      sequence,
      categoryId: resolveValue(
        categoryId,
        banner.get('categoryId'),
        (value) => new UniqueEntityID(value),
      ),
      subCategoryId: resolveValue(
        subCategoryId,
        banner.get('subCategoryId'),
        (value) => new UniqueEntityID(value),
      ),
    });

    await this.bannersRepository.save(banner);

    return right({
      banner,
    });
  }
}
