import { Either, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Category } from '@/domain/enterprise/entities';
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
      imageId: imageId ? new UniqueEntityID(imageId) : undefined,
      selectedImageId: selectedImageId
        ? new UniqueEntityID(selectedImageId)
        : undefined,
      parentId: parentId ? new UniqueEntityID(parentId) : undefined,
    });

    await this.categoriesRepository.create(category);

    return right({
      category,
    });
  }
}
