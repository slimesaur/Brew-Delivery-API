import { Either, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Category } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { CategoriesRepository } from '../../repositories';

interface RegisterCategoryUseCaseRequest {
  name: string;
  description?: string;
  sequence?: number;
  parentId?: string;
  imageId?: string;
  selectedImageId?: string;
}

type RegisterCategoryUseCaseResponse = Either<
  null,
  {
    category: Category;
  }
>;

@Injectable()
export class RegisterCategoryUseCase {
  constructor(private categoriesRepository: CategoriesRepository) {}

  async execute({
    name,
    imageId,
    selectedImageId,
    parentId,
  }: RegisterCategoryUseCaseRequest): Promise<RegisterCategoryUseCaseResponse> {
    const category = Category.create({
      name,
      imageId: resolveValue(
        imageId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      selectedImageId: resolveValue(
        selectedImageId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      parentId: resolveValue(
        parentId,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
    });

    await this.categoriesRepository.create(category);

    return right({
      category,
    });
  }
}
