import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Category } from '@/domain/enterprise/entities';

import { CategoriesRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';

interface EditCategoryUseCaseRequest {
  categoryId: string;
  name?: string;
  description?: string;
  sequence?: number;
  parentId?: string;
  imageId?: string;
  selectedImageId?: string;
}

type EditCategoryUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    category: Category;
  }
>;

@Injectable()
export class EditCategoryUseCase {
  constructor(private categoriesRepository: CategoriesRepository) {}

  async execute({
    categoryId,
    name,
    imageId,
    selectedImageId,
    description,
    parentId,
    sequence,
  }: EditCategoryUseCaseRequest): Promise<EditCategoryUseCaseResponse> {
    const category = await this.categoriesRepository.findById(categoryId);

    if (!category) {
      return left(new ResourceNotFoundError('id', categoryId));
    }

    category.update({
      name,
      description,
      sequence,
      imageId: imageId ? new UniqueEntityID(imageId) : category.get('imageId'),
      selectedImageId: selectedImageId
        ? new UniqueEntityID(selectedImageId)
        : category.get('selectedImageId'),
      parentId: parentId
        ? new UniqueEntityID(parentId)
        : category.get('parentId'),
    });

    await this.categoriesRepository.save(category);

    return right({
      category,
    });
  }
}
