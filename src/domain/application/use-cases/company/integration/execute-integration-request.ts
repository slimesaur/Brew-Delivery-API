import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import {
  AuthIntegration,
  IntegrationResponse,
} from '@/domain/application/integrations';
import {
  CompaniesRepository,
  IntegrationRepository,
} from '@/domain/application/repositories';
import { Injectable } from '@nestjs/common';

interface ExecuteIntegrationRequestUseCaseRequest {
  integrationId: string;
  companyId: string;
  action: string;
  params?: Record<string, any>;
}

type ExecuteIntegrationRequestUseCaseResponse = IntegrationResponse;

type ExecuteIntegrationRequestUseCaseResult = Either<
  ResourceNotFoundError,
  ExecuteIntegrationRequestUseCaseResponse
>;

@Injectable()
export class ExecuteIntegrationRequestUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationRepository: IntegrationRepository,
    private integrationsService: AuthIntegration,
  ) {}

  async execute({
    integrationId,
    companyId,
    action,
    params,
  }: ExecuteIntegrationRequestUseCaseRequest): Promise<ExecuteIntegrationRequestUseCaseResult> {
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

    try {
      const response = await this.integrationsService.request({
        provider: integration.get('provider'),
        company,
        action,
        params,
        integrationId: integration.id.toString(),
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
