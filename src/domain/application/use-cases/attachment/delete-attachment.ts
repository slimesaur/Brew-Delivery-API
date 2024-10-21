import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Attachment } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { AttachmentsRepository } from '../../repositories';
import { Uploader } from '../../storage';

export interface DeleteAttachmentRequest {
  attachmentId: string;
}

export type DeleteAttachmentResponse = Either<
  ResourceNotFoundError,
  { attachment: Attachment }
>;

@Injectable()
export class DeleteAttachmentUseCase {
  constructor(
    private attachmentsRepository: AttachmentsRepository,
    private uploader: Uploader,
  ) {}

  async execute({
    attachmentId,
  }: DeleteAttachmentRequest): Promise<DeleteAttachmentResponse> {
    const attachment = await this.attachmentsRepository.findById(attachmentId);

    if (!attachment) {
      return left(new ResourceNotFoundError('id', attachmentId));
    }

    await this.uploader.delete(attachmentId);

    await this.attachmentsRepository.delete(attachmentId);

    return right({
      attachment,
    });
  }
}
