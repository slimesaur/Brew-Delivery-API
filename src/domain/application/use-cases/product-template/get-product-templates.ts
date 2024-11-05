import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  ProductTemplatesRepository,
  PaginatedProductTemplateResult,
  PaginationProductTemplateParams,
} from '../../repositories';

type GetProductTemplatesUseCaseResponse = Either<
  null,
  PaginatedProductTemplateResult
>;

@Injectable()
export class GetProductTemplatesUseCase {
  constructor(private productTemplatesRepository: ProductTemplatesRepository) {}

  async execute(
    params?: PaginationProductTemplateParams,
  ): Promise<GetProductTemplatesUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const productTemplates =
      await this.productTemplatesRepository.findMany(pagination);

    return right(productTemplates);
  }
}
