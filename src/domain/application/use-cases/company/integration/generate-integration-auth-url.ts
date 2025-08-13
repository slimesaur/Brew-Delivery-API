import { Either, left, right } from '@/core/either';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import { AuthIntegration } from '@/domain/application/integrations';
import { CompaniesRepository } from '@/domain/application/repositories';
import { Injectable } from '@nestjs/common';

interface GenerateIntegrationAuthUrlUseCaseRequest {
  companyId: string;
  provider: string;
}

interface GenerateIntegrationAuthUrlUseCaseResponse {
  authUrl: string;
}

type GenerateIntegrationAuthUrlUseCaseResult = Either<
  ResourceNotFoundError | BadFormattedError,
  GenerateIntegrationAuthUrlUseCaseResponse
>;

@Injectable()
export class GenerateIntegrationAuthUrlUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationsService: AuthIntegration,
  ) {}

  async execute({
    companyId,
    provider,
  }: GenerateIntegrationAuthUrlUseCaseRequest): Promise<GenerateIntegrationAuthUrlUseCaseResult> {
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
      const authUrl = await this.integrationsService.generateAuthorizationUrl({
        provider,
        company,
      });

      if (!authUrl) {
        return left(new BadFormattedError('Authorization URL', ['valid URL']));
      }

      return right({ authUrl });
    } catch {
      return left(new BadFormattedError('Authorization URL', ['valid URL']));
    }
  }
}
