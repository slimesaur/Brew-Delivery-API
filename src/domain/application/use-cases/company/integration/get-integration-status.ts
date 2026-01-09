import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import {
  AuthIntegration,
  ProviderConfiguration,
} from '@/domain/application/integrations';
import {
  CompaniesRepository,
  IntegrationRepository,
} from '@/domain/application/repositories';
import { Injectable } from '@nestjs/common';

interface GetIntegrationStatusUseCaseRequest {
  integrationId: string;
  companyId: string;
}

type GetIntegrationStatusUseCaseResponse = ProviderConfiguration;

type GetIntegrationStatusUseCaseResult = Either<
  ResourceNotFoundError,
  GetIntegrationStatusUseCaseResponse
>;

@Injectable()
export class GetIntegrationStatusUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationRepository: IntegrationRepository,
    private integrationsService: AuthIntegration,
  ) {}

  async execute({
    integrationId,
    companyId,
  }: GetIntegrationStatusUseCaseRequest): Promise<GetIntegrationStatusUseCaseResult> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('Company', companyId));
    }

    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    if (integration.get('companyId').toString() !== companyId) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    const providerConfig =
      await this.integrationsService.getProviderConfigurations({
        provider: integration.get('provider'),
        company,
      });

    return right(providerConfig);
  }
}
