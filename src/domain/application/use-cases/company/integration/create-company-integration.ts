import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import {
  CompaniesRepository,
  IntegrationRepository,
} from '@/domain/application/repositories';
import { Integration } from '@/domain/enterprise/entities/integration';
import { Injectable } from '@nestjs/common';

interface CreateCompanyIntegrationUseCaseRequest {
  companyId: string;
  name: string;
  provider: string;
  credentials: Record<string, any>;
  externalId?: string;
}

interface CreateCompanyIntegrationUseCaseResponse {
  integration: Integration;
}

type CreateCompanyIntegrationUseCaseResult = Either<
  ResourceNotFoundError | BadFormattedError,
  CreateCompanyIntegrationUseCaseResponse
>;

@Injectable()
export class CreateCompanyIntegrationUseCase {
  constructor(
    private companiesRepository: CompaniesRepository,
    private integrationRepository: IntegrationRepository,
  ) {}

  async execute({
    companyId,
    name,
    provider,
    credentials,
    externalId,
  }: CreateCompanyIntegrationUseCaseRequest): Promise<CreateCompanyIntegrationUseCaseResult> {
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      return left(new ResourceNotFoundError('company_id', companyId));
    }

    if (externalId) {
      const existingIntegration =
        await this.integrationRepository.findByExternalId(externalId, provider);

      if (existingIntegration) {
        return left(
          new BadFormattedError('external_id', [
            'This external ID is already in use for this provider',
          ]),
        );
      }
    }

    const integration = Integration.create({
      name,
      provider,
      credentials,
      externalId: externalId || null,
      companyId: new UniqueEntityID(companyId),
    });

    await this.integrationRepository.create(integration);

    return right({ integration });
  }
}
