import { Either, left, right } from '@/core/either';
import { Injectable } from '@nestjs/common';

import { ResourceNotFoundError } from '@/core/errors';
import { Attachment } from '@/domain/enterprise/entities';

import { Uploader } from '../../storage';
import { AttachmentsRepository } from '../../repositories';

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
