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
  }: ListCompanyIntegrationsUseCaseRequest): Promise<ListCompanyIntegrationsUseCaseResult> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('company_id', companyId));
    }

    let integrations: Integration[];

    if (provider) {
      integrations = await this.integrationRepository.findByCompanyAndProvider(
        companyId,
        provider,
      );
    } else {
      const result = await this.integrationRepository.findMany({
        company: companyId,
      });
      integrations = result.integrations;
    }

    return right({ integrations });
  }
}
