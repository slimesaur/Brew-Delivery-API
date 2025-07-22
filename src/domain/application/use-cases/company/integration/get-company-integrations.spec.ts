import { ResourceNotFoundError } from '@/core/errors';
import {
  AuthIntegration,
  ProviderConfiguration,
} from '@/domain/application/integrations';
import { makeCompany } from 'test/factories/make-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { GetCompanyIntegrationsUseCase } from './get-company-integrations';

// Mock implementation of AuthIntegration
class MockAuthIntegration extends AuthIntegration {
  async configureCredentials(): Promise<boolean> {
    return true;
  }

  async generateAuthorizationUrl(): Promise<string | null> {
    return 'https://example.com/auth';
  }

  async isAuthenticated(): Promise<boolean> {
    return true;
  }

  async authenticate(): Promise<any> {
    return { success: true };
  }

  async callback(): Promise<any> {
    return { success: true };
  }

  async getProviderConfigurations(): Promise<ProviderConfiguration> {
    return {
      provider: 'test-provider',
      isConnected: true,
      configuration: { test: 'config' },
      connectionStatus: 'Connected',
    };
  }
}

let companiesRepository: InMemoryCompaniesRepository;
let integrationsService: MockAuthIntegration;
let sut: GetCompanyIntegrationsUseCase;

describe('Get Company Integrations', () => {
  beforeEach(() => {
    companiesRepository = new InMemoryCompaniesRepository();
    integrationsService = new MockAuthIntegration();
    sut = new GetCompanyIntegrationsUseCase(
      companiesRepository,
      integrationsService,
    );
  });

  it('should be able to get company integrations', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const mockConfiguration: ProviderConfiguration = {
      provider: 'ifood',
      isConnected: true,
      configuration: { ifoodId: '123', storeType: 'food' },
      connectionStatus: 'Connected',
    };

    const getProviderConfigurationsSpy = vi
      .spyOn(integrationsService, 'getProviderConfigurations')
      .mockResolvedValue(mockConfiguration);

    const result = await sut.execute({
      companyId: company.id.toString(),
    });

    expect(result.isRight()).toBe(true);

    if (result.isRight()) {
      expect(result.value.companyId).toBe(company.id.toString());
      expect(result.value.integrations).toHaveLength(3); // ifood, bling, foody-delivery
      expect(result.value.integrations[0]).toEqual(mockConfiguration);
    }

    expect(getProviderConfigurationsSpy).toHaveBeenCalledTimes(3);
    expect(getProviderConfigurationsSpy).toHaveBeenCalledWith({
      provider: 'ifood',
      company,
    });
  });

  it('should return error when company is not found', async () => {
    const result = await sut.execute({
      companyId: 'non-existing-company-id',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should handle integration errors gracefully', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const getProviderConfigurationsSpy = vi
      .spyOn(integrationsService, 'getProviderConfigurations')
      .mockRejectedValue(new Error('Integration error'));

    const result = await sut.execute({
      companyId: company.id.toString(),
    });

    expect(result.isRight()).toBe(true);

    if (result.isRight()) {
      expect(result.value.integrations).toHaveLength(3);
      result.value.integrations.forEach((integration) => {
        expect(integration.isConnected).toBe(false);
        expect(integration.configuration).toEqual({});
        expect(integration.connectionStatus).toBe(
          'Error retrieving configuration',
        );
      });
    }

    expect(getProviderConfigurationsSpy).toHaveBeenCalledTimes(3);
  });

  it('should handle mixed success and error scenarios', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const mockSuccessConfig: ProviderConfiguration = {
      provider: 'ifood',
      isConnected: true,
      configuration: { ifoodId: '123' },
      connectionStatus: 'Connected',
    };

    const getProviderConfigurationsSpy = vi
      .spyOn(integrationsService, 'getProviderConfigurations')
      .mockImplementation(async ({ provider }) => {
        if (provider === 'ifood') {
          return mockSuccessConfig;
        }
        throw new Error('Provider error');
      });

    const result = await sut.execute({
      companyId: company.id.toString(),
    });

    expect(result.isRight()).toBe(true);

    if (result.isRight()) {
      expect(result.value.integrations).toHaveLength(3);

      // First one should be successful (ifood)
      expect(result.value.integrations[0]).toEqual(mockSuccessConfig);

      // Others should have error status
      expect(result.value.integrations[1].isConnected).toBe(false);
      expect(result.value.integrations[2].isConnected).toBe(false);
    }

    expect(getProviderConfigurationsSpy).toHaveBeenCalledTimes(3);
  });
});
