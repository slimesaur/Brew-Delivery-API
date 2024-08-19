import { InMemoryBannersRepository } from 'test/repositories/in-memory-banners-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { EditBannerUseCase } from './edit-banner';
import { makeBanner } from 'test/factories/make-banner';

import {
  mockDeleteAttachment,
  mockUploadAttachment,
} from 'test/mocks/mock-attachmentspec';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  InvalidAttachmentTypeError,
  ResourceNotFoundError,
} from '@/core/errors';

let bannersRepository: InMemoryBannersRepository;
let sut: EditBannerUseCase;

describe('Edit Banner', () => {
  beforeEach(async () => {
    bannersRepository = new InMemoryBannersRepository();
    sut = new EditBannerUseCase(
      bannersRepository,
      mockUploadAttachment,
      mockDeleteAttachment,
    );
  });

  it('should be able to update a banner', async () => {
    const banner = makeBanner();

    await bannersRepository.create(banner);

    const name = banner.props.name + ' updated';

    const result = await sut.execute({
      bannerId: banner.id.toValue(),
      name,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.banner?.props.name).toBe(name);
  });

  it('should be able to update a banner with image', async () => {
    const banner = makeBanner({ attachmentId: null });

    await bannersRepository.create(banner);

    const name = banner.props.name + ' updated';

    const result = await sut.execute({
      bannerId: banner.id.toValue(),
      name,
      fileName: 'image.jpg',
      fileType: 'image/jpeg',
      file: Buffer.from('image'),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.banner?.props.name).toBe(name);
    expect(result.value?.banner?.props.attachmentId).toBeInstanceOf(
      UniqueEntityID,
    );
  });

  it('should not be able to update a banner with a banner not found', async () => {
    const banner = makeBanner();

    await bannersRepository.create(banner);

    const result = await sut.execute({
      bannerId: new UniqueEntityID().toValue(),
      name: banner.props.name + ' updated',
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to update a banner with a invalid attachment', async () => {
    const banner = makeBanner();

    await bannersRepository.create(banner);

    const result = await sut.execute({
      bannerId: banner.id.toValue(),
      name: banner.props.name + ' updated',
      fileName: 'image.jpg',
      fileType: 'application/pdf',
      file: Buffer.from('image'),
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidAttachmentTypeError);
  });

  it('should be able to update a banner and remove image', async () => {
    const banner = makeBanner({});

    await bannersRepository.create(banner);

    const result = await sut.execute({
      bannerId: banner.id.toValue(),
      name: banner.props.name + ' updated',
      attachmentId: null,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.banner?.props.attachmentId).toBe(null);
  });
});
