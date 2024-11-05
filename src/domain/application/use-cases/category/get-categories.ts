import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  CategoriesRepository,
  PaginatedCategoryResult,
  PaginationCategoryParams,
} from '../../repositories';

type GetCategoriesUseCaseResponse = Either<null, PaginatedCategoryResult>;

@Injectable()
export class GetCategoriesUseCase {
  constructor(private categoriesRepository: CategoriesRepository) {}

  async execute(
    params?: PaginationCategoryParams,
  ): Promise<GetCategoriesUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const categories = await this.categoriesRepository.findMany(pagination);

    return right(categories);
  }
}
