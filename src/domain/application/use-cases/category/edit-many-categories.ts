import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { Category } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { CategoriesRepository } from '../../repositories';

interface EditManyCategoriesUseCaseRequest {
  updates: Array<{
    categoryId: string;
    sequence: number;
    parentId?: string | null;
  }>;
}

type EditManyCategoriesUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    updatedCategories: Category[];
  }
>;

@Injectable()
export class EditManyCategoriesUseCase {
  constructor(private categoriesRepository: CategoriesRepository) {}

  async execute({
    updates,
  }: EditManyCategoriesUseCaseRequest): Promise<EditManyCategoriesUseCaseResponse> {
    const updatedCategories: Category[] = [];

    const categoryIds = updates.map((u) => u.categoryId);
    const foundCategories =
      await this.categoriesRepository.findManyByIds(categoryIds);

    const categoriesMap = new Map<string, Category>();

    foundCategories.forEach((category) =>
      categoriesMap.set(category.id.toString(), category),
    );

    for (const update of updates) {
      const category = categoriesMap.get(update.categoryId);
      if (!category) {
        return left(new ResourceNotFoundError('id', update.categoryId));
      }

      category.update({
        sequence: update.sequence,
        parentId: resolveValue(
          update.parentId,
          category.get('parentId'),
          (value) => new UniqueEntityID(value),
        ),
      });

      updatedCategories.push(category);
    }

    await this.categoriesRepository.bulkUpdate(updatedCategories);

    return right({
      updatedCategories,
    });
  }
}
