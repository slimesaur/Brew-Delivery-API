import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import {
  AuthIntegration,
  ProviderConfiguration,
} from '@/domain/application/integrations';
import {
  CompaniesRepository,
  UsersRepository,
} from '@/domain/application/repositories';
import { Company } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

interface GetIntegrationsByProviderUseCaseRequest {
  provider: string;
  userId: string;
}

interface CompanyIntegration extends ProviderConfiguration {
  companyId: string;
  companyName: string;
}

interface GetIntegrationsByProviderUseCaseResponse {
  provider: string;
  integrations: CompanyIntegration[];
}

type GetIntegrationsByProviderUseCaseResult = Either<
  BadFormattedError | ResourceNotFoundError,
  GetIntegrationsByProviderUseCaseResponse
>;

@Injectable()
export class GetIntegrationsByProviderUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private companiesRepository: CompaniesRepository,
    private integrationsService: AuthIntegration,
  ) {}

  async execute({
    provider,
    userId,
  }: GetIntegrationsByProviderUseCaseRequest): Promise<GetIntegrationsByProviderUseCaseResult> {
    const availableProviders = this.integrationsService.getNames();

    if (!availableProviders.includes(provider)) {
      return left(new BadFormattedError(provider, availableProviders));
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) return left(new ResourceNotFoundError('user_id', userId));

    const companies: Company[] = [];

    if (user.companyId) {
      const company = await this.companiesRepository.findById(
        user.companyId.toString(),
      );

      if (!company)
        return left(
          new ResourceNotFoundError('company_id', user.companyId.toString()),
        );

      companies.push(company);
    } else if (user.isAdmin) {
      const companiesResult = await this.companiesRepository.findMany({});

      companiesResult.data.map((c) => companies.push(c));
    }

    const integrations: CompanyIntegration[] = [];

    for (const company of companies) {
      try {
        const configuration =
          await this.integrationsService.getProviderConfigurations({
            provider,
            company,
          });

        integrations.push({
          ...configuration,
          companyId: company.id.toString(),
          companyName: company.props.name,
        });
      } catch {
        integrations.push({
          provider,
          isConnected: false,
          configuration: {},
          connectionStatus: 'Error retrieving configuration',
          companyId: company.id.toString(),
          companyName: company.props.name,
        });
      }
    }

    return right({
      provider,
      integrations,
    });
  }
}
