import { Either, right } from '@/core/either';
import { CategoryDetails } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CategoriesRepository } from '../../repositories';

type GetStorefrontCategoriesUseCaseResponse = Either<
  null,
  { categories: CategoryDetails[] }
>;

@Injectable()
export class GetStorefrontCategoriesUseCase {
  constructor(private categoriesRepository: CategoriesRepository) {}

  async execute(): Promise<GetStorefrontCategoriesUseCaseResponse> {
    const result = await this.categoriesRepository.findMany({
      filter: { desactive: false },
      sort: { sequence: 'asc' },
      limit: 1000,
    });

    return right({ categories: result.data });
  }
}
