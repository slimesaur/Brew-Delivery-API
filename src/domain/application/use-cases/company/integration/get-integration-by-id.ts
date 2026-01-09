import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { IntegrationRepository } from '@/domain/application/repositories';
import { Integration } from '@/domain/enterprise/entities/integration';
import { Injectable } from '@nestjs/common';

interface GetIntegrationByIdUseCaseRequest {
  integrationId: string;
  companyId?: string;
}

interface GetIntegrationByIdUseCaseResponse {
  integration: Integration;
}

type GetIntegrationByIdUseCaseResult = Either<
  ResourceNotFoundError,
  GetIntegrationByIdUseCaseResponse
>;

@Injectable()
export class GetIntegrationByIdUseCase {
  constructor(private integrationRepository: IntegrationRepository) {}

  async execute({
    integrationId,
    companyId,
  }: GetIntegrationByIdUseCaseRequest): Promise<GetIntegrationByIdUseCaseResult> {
    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    if (companyId && integration.get('companyId').toString() !== companyId) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    return right({ integration });
  }
}
