import {
  UploadAttachmentUseCase,
  UploadAttachmentRequest,
  UploadAttachmentResponse,
} from '@/domain/application/use-cases/attachment/upload-attachment';
import {
  DeleteAttachmentUseCase,
  DeleteAttachmentRequest,
  DeleteAttachmentResponse,
} from '@/domain/application/use-cases/attachment/delete-attachment';
import {
  InvalidAttachmentTypeError,
  ResourceNotFoundError,
} from '@/core/errors';
import { left, right } from '@/core/either';
import { makeAttachment } from 'test/factories/make-attachment';
import { randomUUID } from 'node:crypto';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

let mockUploadAttachment: UploadAttachmentUseCase;
let mockDeleteAttachment: DeleteAttachmentUseCase;

beforeEach(() => {
  mockUploadAttachment = {
    execute: vi.fn(
      async (
        props: UploadAttachmentRequest,
      ): Promise<UploadAttachmentResponse> => {
        if (!/^(image\/(jpeg|png))$/.test(props.fileType)) {
          return left(new InvalidAttachmentTypeError(props.fileType));
        }

        if (
          props.attachmentId === 'invalid-attachment-id' &&
          !props.createNotExists
        ) {
          return left(new ResourceNotFoundError('id', props.attachmentId));
        }

        const attachment = makeAttachment(
          {
            title: props.fileName,
            url: randomUUID(),
          },
          props.attachmentId
            ? new UniqueEntityID(props.attachmentId)
            : undefined,
        );

        return right({ attachment });
      },
    ),
  } as unknown as UploadAttachmentUseCase;

  mockDeleteAttachment = {
    execute: vi.fn(
      async (
        props: DeleteAttachmentRequest,
      ): Promise<DeleteAttachmentResponse> => {
        if (props.attachmentId === 'invalid-attachment-id') {
          return left(new ResourceNotFoundError('id', props.attachmentId));
        }

        const attachment = makeAttachment(
          {},
          new UniqueEntityID(props.attachmentId),
        );

        return right({ attachment });
      },
    ),
  } as unknown as DeleteAttachmentUseCase;
});

export { mockUploadAttachment, mockDeleteAttachment };
