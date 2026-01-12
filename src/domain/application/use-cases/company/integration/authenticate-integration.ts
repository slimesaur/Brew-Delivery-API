import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import {
  AuthIntegration,
  AuthResponse,
} from '@/domain/application/integrations';
import {
  CompaniesRepository,
  IntegrationRepository,
} from '@/domain/application/repositories';
import { Injectable } from '@nestjs/common';

interface AuthenticateIntegrationUseCaseRequest {
  integrationId: string;
  companyId: string;
}

type AuthenticateIntegrationUseCaseResponse = AuthResponse;

type AuthenticateIntegrationUseCaseResult = Either<
  ResourceNotFoundError,
  AuthenticateIntegrationUseCaseResponse
>;

@Injectable()
export class AuthenticateIntegrationUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationRepository: IntegrationRepository,
    private integrationsService: AuthIntegration,
  ) {}

  async execute({
    integrationId,
    companyId,
  }: AuthenticateIntegrationUseCaseRequest): Promise<AuthenticateIntegrationUseCaseResult> {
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

    const result = await this.integrationsService.authenticate({
      provider: integration.get('provider'),
      company,
      integrationId: integration.id.toString(),
    });

    return right(result);
  }
}
