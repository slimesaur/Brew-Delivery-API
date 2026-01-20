import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Company } from '@/domain/enterprise/entities/company';
import { StorefrontDetails } from '@/domain/enterprise/entities/value-objects';
import { Injectable } from '@nestjs/common';

import { CompaniesRepository, StorefrontsRepository } from '../../repositories';

interface GetCompanySettingsUseCaseRequest {
  companyId: string;
}

type GetCompanySettingsUseCaseResponse = Either<
  ResourceNotFoundError,
  { storefront: StorefrontDetails | null; company: Company }
>;

@Injectable()
export class GetCompanySettingsUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private storefrontsRepository: StorefrontsRepository,
  ) {}

  async execute({
    companyId,
  }: GetCompanySettingsUseCaseRequest): Promise<GetCompanySettingsUseCaseResponse> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('Company', companyId));
    }

    const companyStorefront =
      await this.storefrontsRepository.findByCompanyId(companyId);
    const globalStorefront =
      await this.storefrontsRepository.findGeneralConfig();
    const storefront = StorefrontDetails.merge(
      companyStorefront,
      globalStorefront,
    );

    return right({
      company,
      storefront,
    });
  }
}
