import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  InvalidAttachmentTypeError,
  ResourceNotFoundError,
} from '@/core/errors';
import { makeCategory } from 'test/factories/make-category';
import {
  mockDeleteAttachment,
  mockUploadAttachment,
} from 'test/mocks/mock-attachmentspec';
import { InMemoryCategoriesRepository } from 'test/repositories/in-memory-categories-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { EditCategoryUseCase } from './edit-category';

let categorysRepository: InMemoryCategoriesRepository;
let sut: EditCategoryUseCase;

describe('Edit Category', () => {
  beforeEach(async () => {
    categorysRepository = new InMemoryCategoriesRepository();
    sut = new EditCategoryUseCase(
      categorysRepository,
      mockUploadAttachment,
      mockDeleteAttachment,
    );
  });

  it('should be able to update a category', async () => {
    const category = makeCategory();

    await categorysRepository.create(category);

    const name = category.props.name + ' updated';

    const result = await sut.execute({
      categoryId: category.id.toValue(),
      name,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.category?.props.name).toBe(name);
  });

  it('should not be able to update a category with a category not found', async () => {
    const category = makeCategory();

    await categorysRepository.create(category);

    const result = await sut.execute({
      categoryId: new UniqueEntityID().toValue(),
      name: category.props.name + ' updated',
    });

    if (result.isRight()) {
      expect(result.isLeft()).toBe(true);
      return;
    }

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should be able to update a category with image', async () => {
    const category = makeCategory({ imageId: null });

    await categorysRepository.create(category);

    const name = category.props.name + ' updated';

    const result = await sut.execute({
      categoryId: category.id.toValue(),
      name,
      image: {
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
    expect(result.value?.category?.props.name).toBe(name);
    expect(result.value?.category?.props.imageId).toBeInstanceOf(
      UniqueEntityID,
    );
  });

  it('should not be able to update a category with a invalid image', async () => {
    const category = makeCategory();

    await categorysRepository.create(category);

    const result = await sut.execute({
      categoryId: category.id.toValue(),
      name: category.props.name + ' updated',
      image: {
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

  it('should be able to update a category and remove image', async () => {
    const category = makeCategory({});

    await categorysRepository.create(category);

    const result = await sut.execute({
      categoryId: category.id.toValue(),
      name: category.props.name + ' updated',
      imageId: null,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.category?.props.imageId).toBe(null);
  });

  it('should be able to update a category with selected image', async () => {
    const category = makeCategory({ selectedImageId: null });

    await categorysRepository.create(category);

    const name = category.props.name + ' updated';

    const result = await sut.execute({
      categoryId: category.id.toValue(),
      name,
      selectedImage: {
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
    expect(result.value?.category?.props.name).toBe(name);
    expect(result.value?.category?.props.selectedImageId).toBeInstanceOf(
      UniqueEntityID,
    );
  });

  it('should not be able to update a category with a invalid selected image', async () => {
    const category = makeCategory();

    await categorysRepository.create(category);

    const result = await sut.execute({
      categoryId: category.id.toValue(),
      name: category.props.name + ' updated',
      selectedImage: {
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

  it('should be able to update a category and remove selected image', async () => {
    const category = makeCategory({});

    await categorysRepository.create(category);

    const result = await sut.execute({
      categoryId: category.id.toValue(),
      name: category.props.name + ' updated',
      selectedImageId: null,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.category?.props.selectedImageId).toBe(null);
  });
});
