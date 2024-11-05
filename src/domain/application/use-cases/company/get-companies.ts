import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  CompaniesRepository,
  PaginatedCompanyResult,
  PaginationCompanyParams,
} from '../../repositories';

type GetCompaniesUseCaseResponse = Either<null, PaginatedCompanyResult>;

@Injectable()
export class GetCompaniesUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute(
    params?: PaginationCompanyParams,
  ): Promise<GetCompaniesUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const companies = await this.companiesRepository.findMany(pagination);

    return right(companies);
  }
}
