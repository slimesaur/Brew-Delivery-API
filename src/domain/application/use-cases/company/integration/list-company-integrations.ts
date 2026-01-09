import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import {
  CompaniesRepository,
  IntegrationRepository,
} from '@/domain/application/repositories';
import { Integration } from '@/domain/enterprise/entities/integration';
import { Injectable } from '@nestjs/common';

interface ListCompanyIntegrationsUseCaseRequest {
  companyId: string;
  provider?: string;
  deleted?: string;
}

interface ListCompanyIntegrationsUseCaseResponse {
  integrations: Integration[];
}

type ListCompanyIntegrationsUseCaseResult = Either<
  ResourceNotFoundError,
  ListCompanyIntegrationsUseCaseResponse
>;

@Injectable()
export class ListCompanyIntegrationsUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationRepository: IntegrationRepository,
  ) {}

  async execute({
    companyId,
    provider,
    deleted,
  }: ListCompanyIntegrationsUseCaseRequest): Promise<ListCompanyIntegrationsUseCaseResult> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('company_id', companyId));
    }

    const result = await this.integrationRepository.findMany({
      company: companyId,
      filter: {
        provider,
        deleted,
      },
    });

    return right({ integrations: result.integrations });
  }
}
