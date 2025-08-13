import { Either, left, right } from '@/core/either';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import { AuthIntegration } from '@/domain/application/integrations';
import { CompaniesRepository } from '@/domain/application/repositories';
import { Injectable } from '@nestjs/common';

interface ConfigureCompanyIntegrationUseCaseRequest {
  companyId: string;
  provider: string;
  configuration: Record<string, any>;
}

interface ConfigureCompanyIntegrationUseCaseResponse {
  success: boolean;
}

type ConfigureCompanyIntegrationUseCaseResult = Either<
  ResourceNotFoundError | BadFormattedError,
  ConfigureCompanyIntegrationUseCaseResponse
>;

@Injectable()
export class ConfigureCompanyIntegrationUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationsService: AuthIntegration,
  ) {}

  async execute({
    companyId,
    provider,
    configuration,
  }: ConfigureCompanyIntegrationUseCaseRequest): Promise<ConfigureCompanyIntegrationUseCaseResult> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('Company', companyId));
    }

    const validProviders = [
      'ifood',
      'bling-orders',
      'bling-inventory',
      'foody-delivery',
    ];

    if (!validProviders.includes(provider)) {
      return left(new BadFormattedError(provider, validProviders));
    }

    try {
      const success = await this.integrationsService.configureCredentials({
        provider,
        company,
        credentials: configuration,
      });

      return right({ success });
    } catch {
      // If the integration service throws an error, we consider it a configuration failure
      return right({ success: false });
    }
  }
}
