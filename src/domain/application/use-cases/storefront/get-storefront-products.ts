import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors/user-cases/resource-not-found-error';
import { ProductDetails } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import {
  CompaniesRepository,
  ProductProductsRepository,
} from '../../repositories';

interface GetStorefrontProductsUseCaseRequest {
  companyId: string;
  categoryId?: string;
}

type GetStorefrontProductsUseCaseResponse = Either<
  ResourceNotFoundError,
  { products: ProductDetails[] }
>;

@Injectable()
export class GetStorefrontProductsUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private productProductsRepository: ProductProductsRepository,
  ) {}

  async execute({
    companyId,
    categoryId,
  }: GetStorefrontProductsUseCaseRequest): Promise<GetStorefrontProductsUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company || company.isDeleted) {
      return left(new ResourceNotFoundError('Company', companyId));
    }

    const result = await this.productProductsRepository.findMany({
      filter: {
        company_id: companyId,
        category_id: categoryId,
        desactive: false,
      },
      sort: { sequence: 'asc' },
      limit: 1000,
    });

    return right({ products: result.data });
  }
}
