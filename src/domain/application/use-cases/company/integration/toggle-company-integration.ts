import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { IntegrationRepository } from '@/domain/application/repositories';
import { Integration } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

interface ToggleCompanyIntegrationUseCaseRequest {
  integrationId: string;
  companyId?: string;
}

type ToggleCompanyIntegrationUseCaseResult = Either<
  ResourceNotFoundError,
  { integration: Integration }
>;

@Injectable()
export class ToggleCompanyIntegrationUseCase {
  constructor(private integrationRepository: IntegrationRepository) {}

  async execute({
    integrationId,
    companyId,
  }: ToggleCompanyIntegrationUseCaseRequest): Promise<ToggleCompanyIntegrationUseCaseResult> {
    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    if (companyId && integration.get('companyId').toString() !== companyId) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    integration.toggle();

    await this.integrationRepository.save(integration);

    return right({ integration });
  }
}
