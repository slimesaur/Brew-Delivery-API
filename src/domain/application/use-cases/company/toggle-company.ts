import { Injectable } from '@nestjs/common';

import { Either, left, right } from '@/core/either';
import { Company } from '@/domain/enterprise/entities';

import { CompaniesRepository } from '../../repositories';

import { ResourceNotFoundError } from '@/core/errors';

interface ToggleCompanyUseCaseRequest {
  companyId: string;
}

type ToggleCompanyUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    company: Company;
  }
>;

@Injectable()
export class ToggleCompanyUseCase {
  constructor(private companiesRepository: CompaniesRepository) {}

  async execute({
    companyId,
  }: ToggleCompanyUseCaseRequest): Promise<ToggleCompanyUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('id', companyId));
    }

    company.toggle();

    await this.companiesRepository.save(company);

    return right({
      company,
    });
  }
}
