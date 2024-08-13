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
  attachmentId?: string;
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
    attachmentId,
    description,
    parentId,
    sequence,
  }: EditCategoryUseCaseRequest): Promise<EditCategoryUseCaseResponse> {
    const category = await this.categoriesRepository.findById(categoryId);

    if (!category) {
      return left(new ResourceNotFoundError());
    }

    category.name = name || category.name;
    category.attachmentId = new UniqueEntityID(
      attachmentId || category.attachmentId?.toString(),
    );
    category.description = description || category.description;
    category.parentId = new UniqueEntityID(
      parentId || category.parentId?.toString(),
    );
    category.sequence = sequence || category.sequence;

    await this.categoriesRepository.save(category);

    return right({
      category,
    });
  }
}
