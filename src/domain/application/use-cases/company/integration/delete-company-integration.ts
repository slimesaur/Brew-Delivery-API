import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { IntegrationRepository } from '@/domain/application/repositories';
import { Injectable } from '@nestjs/common';

interface DeleteCompanyIntegrationUseCaseRequest {
  integrationId: string;
  companyId?: string;
}

type DeleteCompanyIntegrationUseCaseResult = Either<
  ResourceNotFoundError,
  null
>;

@Injectable()
export class DeleteCompanyIntegrationUseCase {
  constructor(private integrationRepository: IntegrationRepository) {}

  async execute({
    integrationId,
    companyId,
  }: DeleteCompanyIntegrationUseCaseRequest): Promise<DeleteCompanyIntegrationUseCaseResult> {
    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    if (companyId && integration.get('companyId').toString() !== companyId) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    await this.integrationRepository.softDelete(integrationId);

    return right(null);
  }
}
