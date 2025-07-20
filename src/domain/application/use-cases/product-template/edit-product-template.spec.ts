import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  InvalidAttachmentTypeError,
  ResourceNotFoundError,
} from '@/core/errors';
import { makeProductTemplate } from 'test/factories/make-product-template';
import {
  mockDeleteAttachment,
  mockUploadAttachment,
} from 'test/mocks/mock-attachmentspec';
import { InMemoryCategoriesRepository } from 'test/repositories/in-memory-categories-repository';
import { InMemoryProductTemplatesRepository } from 'test/repositories/in-memory-product-templates-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { EditProductTemplateUseCase } from './edit-product-template';

let productTemplatesRepository: InMemoryProductTemplatesRepository;
let inMemoryCategoriesRepository: InMemoryCategoriesRepository;
let sut: EditProductTemplateUseCase;

describe('Edit ProductTemplate', () => {
  beforeEach(async () => {
    productTemplatesRepository = new InMemoryProductTemplatesRepository();
    inMemoryCategoriesRepository = new InMemoryCategoriesRepository();
    sut = new EditProductTemplateUseCase(
      productTemplatesRepository,
      inMemoryCategoriesRepository,
      mockUploadAttachment,
      mockDeleteAttachment,
    );
  });

  it('should be able to update a productTemplate', async () => {
    const productTemplate = makeProductTemplate();

    await productTemplatesRepository.create(productTemplate);

    const name = productTemplate.props.name + ' updated';

    const result = await sut.execute({
      productTemplateId: productTemplate.id.toValue(),
      name,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.productTemplate?.props.name).toBe(name);
  });

  it('should not be able to update a productTemplate with a productTemplate not found', async () => {
    const productTemplate = makeProductTemplate();

    await productTemplatesRepository.create(productTemplate);

    const result = await sut.execute({
      productTemplateId: new UniqueEntityID().toValue(),
      name: productTemplate.props.name + ' updated',
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should be able to update a productTemplate with image', async () => {
    const productTemplate = makeProductTemplate({ attachmentId: null });

    await productTemplatesRepository.create(productTemplate);

    const name = productTemplate.props.name + ' updated';

    const result = await sut.execute({
      productTemplateId: productTemplate.id.toValue(),
      name,
      attachment: {
        fileName: 'image.jpg',
        fileType: 'image/jpeg',
        file: Buffer.from('image'),
      },
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.productTemplate?.props.name).toBe(name);
    expect(result.value?.productTemplate?.props.attachmentId).toBeInstanceOf(
      UniqueEntityID,
    );
  });

  it('should not be able to update a productTemplate with a invalid image', async () => {
    const productTemplate = makeProductTemplate();

    await productTemplatesRepository.create(productTemplate);

    const result = await sut.execute({
      productTemplateId: productTemplate.id.toValue(),
      name: productTemplate.props.name + ' updated',
      attachment: {
        fileName: 'image.jpg',
        fileType: 'application/pdf',
        file: Buffer.from('image'),
      },
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidAttachmentTypeError);
  });

  it('should be able to update a productTemplate and remove image', async () => {
    const productTemplate = makeProductTemplate({});

    await productTemplatesRepository.create(productTemplate);

    const result = await sut.execute({
      productTemplateId: productTemplate.id.toValue(),
      name: productTemplate.props.name + ' updated',
      attachmentId: null,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.productTemplate?.props.attachmentId).toBe(null);
  });
});
