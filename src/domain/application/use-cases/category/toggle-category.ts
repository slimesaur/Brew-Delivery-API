import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Category } from '@/domain/enterprise/entities';

import { CategoriesRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface ToggleCategoryUseCaseRequest {
  categoryId: string;
}

type ToggleCategoryUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    category: Category;
  }
>;

@Injectable()
export class ToggleCategoryUseCase {
  constructor(private categoriesRepository: CategoriesRepository) {}

  async execute({
    categoryId,
  }: ToggleCategoryUseCaseRequest): Promise<ToggleCategoryUseCaseResponse> {
    const category = await this.categoriesRepository.findById(categoryId);

    if (!category) {
      return left(new ResourceNotFoundError('id', categoryId));
    }

    category.toggle();

    await this.categoriesRepository.save(category);

    return right({
      category,
    });
  }
}
