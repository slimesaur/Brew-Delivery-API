import { Either, left, right } from '@/core/either';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import {
  AuthIntegration,
  IntegrationResponse,
} from '@/domain/application/integrations';
import { CompaniesRepository } from '@/domain/application/repositories';
import { Injectable } from '@nestjs/common';

interface ProcessIntegrationRequestUseCaseRequest {
  companyId: string;
  provider: string;
  action: string;
  params?: Record<string, any>;
}

type ProcessIntegrationRequestUseCaseResponse = IntegrationResponse;

type ProcessIntegrationRequestUseCaseResult = Either<
  ResourceNotFoundError | BadFormattedError,
  ProcessIntegrationRequestUseCaseResponse
>;

@Injectable()
export class ProcessIntegrationRequestUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationsService: AuthIntegration,
  ) {}

  async execute({
    companyId,
    provider,
    action,
    params,
  }: ProcessIntegrationRequestUseCaseRequest): Promise<ProcessIntegrationRequestUseCaseResult> {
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
      const response = await this.integrationsService.request({
        provider,
        company,
        action,
        params,
      });

      return right(response);
    } catch (error) {
      return right({
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  }
}
