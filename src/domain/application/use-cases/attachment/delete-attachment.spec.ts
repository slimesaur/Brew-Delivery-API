import { ResourceNotFoundError } from '@/core/errors';
import { makeAttachment } from 'test/factories/make-attachment';
import { InMemoryAttachmentsRepository } from 'test/repositories/in-memory-attachments-repository';
import { FakeUploader } from 'test/storage/fake-uploader';

import { DeleteAttachmentUseCase } from './delete-attachment';

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let fakeUploader: FakeUploader;

let sut: DeleteAttachmentUseCase;

describe('Delete attachment', () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    fakeUploader = new FakeUploader();

    sut = new DeleteAttachmentUseCase(
      inMemoryAttachmentsRepository,
      fakeUploader,
    );
  });

  it('should be able to delete an attachment', async () => {
    const attachment = makeAttachment();

    inMemoryAttachmentsRepository.items.push(attachment);

    const result = await sut.execute({
      attachmentId: attachment.id.toValue(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryAttachmentsRepository.items.length).toEqual(0);
  });

  it('should not be able to delete an attachment that does not exist', async () => {
    const result = await sut.execute({
      attachmentId: 'non-existing-id',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
