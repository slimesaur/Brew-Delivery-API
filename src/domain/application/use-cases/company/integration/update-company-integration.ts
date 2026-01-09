import { Either, left, right } from '@/core/either';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import { AuthIntegration } from '@/domain/application/integrations';
import {
  CompaniesRepository,
  IntegrationRepository,
} from '@/domain/application/repositories';
import {
  Integration,
  IntegrationStatus,
} from '@/domain/enterprise/entities/integration';
import { Injectable } from '@nestjs/common';

interface UpdateCompanyIntegrationUseCaseRequest {
  integrationId: string;
  companyId?: string;
  name?: string;
  credentials?: Record<string, any>;
  externalId?: string;
  status?: IntegrationStatus;
}

interface UpdateCompanyIntegrationUseCaseResponse {
  integration: Integration;
}

type UpdateCompanyIntegrationUseCaseResult = Either<
  ResourceNotFoundError | BadFormattedError,
  UpdateCompanyIntegrationUseCaseResponse
>;

@Injectable()
export class UpdateCompanyIntegrationUseCase {
  constructor(
    private integrationRepository: IntegrationRepository,
    private authIntegration: AuthIntegration,
    private companiesRepository: CompaniesRepository,
  ) {}

  async execute({
    integrationId,
    companyId,
    name,
    credentials,
    externalId,
    status,
  }: UpdateCompanyIntegrationUseCaseRequest): Promise<UpdateCompanyIntegrationUseCaseResult> {
    const integration =
      await this.integrationRepository.findById(integrationId);

    if (!integration) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    if (companyId && integration.get('companyId').toString() !== companyId) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    const company = await this.companiesRepository.findById(
      integration.get('companyId').toString(),
    );

    if (!company) {
      return left(
        new ResourceNotFoundError(
          'company_id',
          integration.get('companyId').toString(),
        ),
      );
    }

    const credentialsToUse = credentials ?? integration.credentials();

    const success = await this.authIntegration.configureCredentials({
      provider: integration.get('provider'),
      credentials: credentialsToUse as Record<string, string>,
      company,
      integrationId: integration.id.toString(),
      integrationName: name || integration.get('name'),
    });

    if (!success) {
      return left(
        new BadFormattedError('credentials', [
          'Invalid credentials for provider',
        ]),
      );
    }

    const updatedIntegration =
      await this.integrationRepository.findById(integrationId);

    if (!updatedIntegration) {
      return left(new ResourceNotFoundError('integration_id', integrationId));
    }

    if (name && updatedIntegration.get('name') !== name) {
      updatedIntegration.update({ name });
    }

    if (externalId && externalId !== updatedIntegration.get('externalId')) {
      const existingIntegration =
        await this.integrationRepository.findByExternalId(
          externalId,
          updatedIntegration.get('provider'),
        );

      if (
        existingIntegration &&
        existingIntegration.id.toString() !== integrationId
      ) {
        return left(
          new BadFormattedError('external_id', [
            'This external ID is already in use for this provider',
          ]),
        );
      }

      updatedIntegration.update({ externalId });
    } else if (externalId === null) {
      updatedIntegration.update({ externalId: null });
    }

    if (status) {
      switch (status) {
        case 'ACTIVE':
          updatedIntegration.activate();
          break;
        case 'INACTIVE':
          updatedIntegration.deactivate();
          break;
        case 'EXPIRED':
          updatedIntegration.markAsExpired();
          break;
        case 'ERROR':
          updatedIntegration.markAsError();
          break;
      }
    }

    await this.integrationRepository.save(updatedIntegration);

    return right({ integration: updatedIntegration });
  }
}
