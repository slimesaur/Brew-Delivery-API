import { Either, right } from '@/core/either';
import { CategoryDetails } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CategoriesRepository } from '../../repositories';

type GetMenuCategoriesUseCaseResponse = Either<
  null,
  { categories: CategoryDetails[] }
>;

@Injectable()
export class GetMenuCategoriesUseCase {
  constructor(private categoriesRepository: CategoriesRepository) {}

  async execute(): Promise<GetMenuCategoriesUseCaseResponse> {
    const result = await this.categoriesRepository.findMany({
      filter: { desactive: false },
      sort: { sequence: 'asc' },
      limit: 1000,
    });

    return right({ categories: result.data });
  }
}
