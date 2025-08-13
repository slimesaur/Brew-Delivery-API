import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import {
  AuthIntegration,
  ProviderConfiguration,
} from '@/domain/application/integrations';
import { CompaniesRepository } from '@/domain/application/repositories';
import { Injectable } from '@nestjs/common';

interface GetCompanyIntegrationsUseCaseRequest {
  companyId: string;
}

interface GetCompanyIntegrationsUseCaseResponse {
  companyId: string;
  integrations: ProviderConfiguration[];
}

type GetCompanyIntegrationsUseCaseResult = Either<
  ResourceNotFoundError,
  GetCompanyIntegrationsUseCaseResponse
>;

@Injectable()
export class GetCompanyIntegrationsUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationsService: AuthIntegration,
  ) {}

  async execute({
    companyId,
  }: GetCompanyIntegrationsUseCaseRequest): Promise<GetCompanyIntegrationsUseCaseResult> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('Company', companyId));
    }

    const providers = [
      'ifood',
      'bling-orders',
      'bling-inventory',
      'foody-delivery',
    ];

    const integrations = await Promise.all(
      providers.map(async (provider) => {
        try {
          const configuration =
            await this.integrationsService.getProviderConfigurations({
              provider,
              company,
            });

          return configuration;
        } catch {
          return {
            provider,
            isConnected: false,
            configuration: {},
            connectionStatus: 'Error retrieving configuration',
          };
        }
      }),
    );

    return right({
      companyId,
      integrations,
    });
  }
}
