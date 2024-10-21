import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';

import {
  ProductProductsRepository,
  PaginatedProductProductResult,
  PaginationProductProductParams,
} from '../../repositories';

type GetProductProductsUseCaseResponse = Either<
  null,
  PaginatedProductProductResult
>;

export class GetProductProductsUseCase {
  constructor(private productProductsRepository: ProductProductsRepository) {}

  async execute(
    params?: PaginationProductProductParams,
  ): Promise<GetProductProductsUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const productProducts =
      await this.productProductsRepository.findMany(pagination);

    return right(productProducts);
  }
}
