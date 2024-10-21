import { InvalidAttachmentTypeError } from '@/core/errors';
import { makeAttachment } from 'test/factories/make-attachment';
import { InMemoryAttachmentsRepository } from 'test/repositories/in-memory-attachments-repository';
import { FakeUploader } from 'test/storage/fake-uploader';

import { UploadAttachmentUseCase } from './upload-attachment';

let inMemoryAttachmentsRepository: InMemoryAttachmentsRepository;
let fakeUploader: FakeUploader;

let sut: UploadAttachmentUseCase;

describe('Upload attachment', () => {
  beforeEach(() => {
    inMemoryAttachmentsRepository = new InMemoryAttachmentsRepository();
    fakeUploader = new FakeUploader();

    sut = new UploadAttachmentUseCase(
      inMemoryAttachmentsRepository,
      fakeUploader,
    );
  });

  it('should be able to upload and create an attachment', async () => {
    const result = await sut.execute({
      fileName: 'profile.png',
      fileType: 'image/png',
      body: Buffer.from(''),
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      attachment: inMemoryAttachmentsRepository.items[0],
    });
    expect(fakeUploader.uploads).toHaveLength(1);
    expect(fakeUploader.uploads[0]).toEqual(
      expect.objectContaining({
        fileName: 'profile.png',
      }),
    );
  });

  it('should not be able to upload an attachment with invalid file type', async () => {
    const result = await sut.execute({
      fileName: 'profile.mp3',
      fileType: 'audio/mpeg',
      body: Buffer.from(''),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidAttachmentTypeError);
  });

  it('should be able to upload and update an attachment', async () => {
    const attachment = makeAttachment();

    inMemoryAttachmentsRepository.items.push(attachment);
    fakeUploader.uploads.push({
      fileName: attachment.get('title'),
      url: attachment.get('url'),
    });

    const newAttachment = makeAttachment();

    const result = await sut.execute({
      attachmentId: attachment.id.toValue(),
      fileName: newAttachment.get('title'),
      fileType: 'image/png',
      body: Buffer.from(''),
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      attachment: inMemoryAttachmentsRepository.items[0],
    });
    expect(fakeUploader.uploads).toHaveLength(1);
    expect(fakeUploader.uploads[0]).toEqual(
      expect.objectContaining({
        fileName: newAttachment.get('title'),
      }),
    );
  });

  it('should not be able to upload an attachment with invalid file type', async () => {
    const attachment = makeAttachment();

    inMemoryAttachmentsRepository.items.push(attachment);

    const result = await sut.execute({
      attachmentId: attachment.id.toValue(),
      fileName: 'profile.mp3',
      fileType: 'audio/mpeg',
      body: Buffer.from(''),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidAttachmentTypeError);
  });
});
