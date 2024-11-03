import { Either, left, right } from '@/core/either';
import {
  InvalidAttachmentTypeError,
  ResourceNotFoundError,
} from '@/core/errors';
import { Attachment } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { AttachmentsRepository } from '../../repositories';
import { Uploader } from '../../storage';

export interface UploadAttachmentRequest {
  attachmentId?: string;
  fileName: string;
  fileType: string;
  body: Buffer;
  createNotExists?: boolean;
}

export type UploadAttachmentResponse = Either<
  InvalidAttachmentTypeError | ResourceNotFoundError,
  { attachment: Attachment }
>;

@Injectable()
export class UploadAttachmentUseCase {
  constructor(
    private attachmentsRepository: AttachmentsRepository,
    private uploader: Uploader,
  ) {}

  async execute({
    attachmentId,
    fileName,
    fileType,
    body,
    createNotExists = true,
  }: UploadAttachmentRequest): Promise<UploadAttachmentResponse> {
    let attachment: Attachment | null = null;

    if (attachmentId)
      attachment = await this.attachmentsRepository.findById(attachmentId);

    if (!createNotExists && !attachment && attachmentId) {
      return left(new ResourceNotFoundError('id', attachmentId));
    }

    if (!/^(image\/(jpeg|png))$/.test(fileType)) {
      return left(new InvalidAttachmentTypeError(fileType));
    }

    const customUrl = Attachment.generateUniqueUrl();

    const { url } = await this.uploader.upload({
      fileName,
      fileType,
      body,
      customUrl,
    });

    if (attachment) {
      await this.uploader.delete(attachment.get('url'));

      attachment.update({
        url,
      });

      await this.attachmentsRepository.save(attachment);

      return right({
        attachment,
      });
    }

    attachment = Attachment.create({
      title: fileName,
      url: url,
    });

    await this.attachmentsRepository.create(attachment);

    return right({
      attachment,
    });
  }
}
