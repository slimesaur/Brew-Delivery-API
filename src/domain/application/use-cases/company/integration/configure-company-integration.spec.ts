import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import {
  AuthIntegration,
  ProviderConfiguration,
} from '@/domain/application/integrations';
import { makeCompany } from 'test/factories/make-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ConfigureCompanyIntegrationUseCase } from './configure-company-integration';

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
let sut: ConfigureCompanyIntegrationUseCase;

describe('Configure Company Integration', () => {
  beforeEach(() => {
    companiesRepository = new InMemoryCompaniesRepository();
    integrationsService = new MockAuthIntegration();
    sut = new ConfigureCompanyIntegrationUseCase(
      companiesRepository,
      integrationsService,
    );
  });

  it('should be able to configure company integration', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const configureCredentialsSpy = vi
      .spyOn(integrationsService, 'configureCredentials')
      .mockResolvedValue(true);

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'ifood',
      configuration: {
        ifoodId: '12345',
        storeType: 'food',
        useIfoodDelivery: true,
      },
    });

    expect(result.isRight()).toBe(true);

    if (result.isRight()) {
      expect(result.value.success).toBe(true);
    }

    expect(configureCredentialsSpy).toHaveBeenCalledWith({
      provider: 'ifood',
      company,
      credentials: {
        ifoodId: '12345',
        storeType: 'food',
        useIfoodDelivery: true,
      },
    });
  });

  it('should return error when company is not found', async () => {
    const result = await sut.execute({
      companyId: 'non-existing-company-id',
      provider: 'ifood',
      configuration: {},
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);

    if (result.isLeft() && result.value instanceof ResourceNotFoundError) {
      expect(result.value.message).toBe('Resource not found');
    }
  });

  it('should return error when provider is invalid', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'invalid-provider',
      configuration: {},
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(BadFormattedError);

    if (result.isLeft() && result.value instanceof BadFormattedError) {
      expect(result.value.message).toBe('Invalid format');
    }
  });

  it('should return success false when configuration fails', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const configureCredentialsSpy = vi
      .spyOn(integrationsService, 'configureCredentials')
      .mockResolvedValue(false);

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'bling',
      configuration: {
        clientId: 'abc123',
        clientSecret: 'secret456',
      },
    });

    expect(result.isRight()).toBe(true);

    if (result.isRight()) {
      expect(result.value.success).toBe(false);
    }

    expect(configureCredentialsSpy).toHaveBeenCalledWith({
      provider: 'bling',
      company,
      credentials: {
        clientId: 'abc123',
        clientSecret: 'secret456',
      },
    });
  });

  it('should return success false when integration service throws error', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const configureCredentialsSpy = vi
      .spyOn(integrationsService, 'configureCredentials')
      .mockRejectedValue(new Error('Integration error'));

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'foody-delivery',
      configuration: {
        token: 'token123',
        webhook: 'https://webhook.url',
      },
    });

    expect(result.isRight()).toBe(true);

    if (result.isRight()) {
      expect(result.value.success).toBe(false);
    }

    expect(configureCredentialsSpy).toHaveBeenCalledWith({
      provider: 'foody-delivery',
      company,
      credentials: {
        token: 'token123',
        webhook: 'https://webhook.url',
      },
    });
  });

  it('should validate all supported providers', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const validProviders = ['ifood', 'bling', 'foody-delivery'];

    for (const provider of validProviders) {
      const result = await sut.execute({
        companyId: company.id.toString(),
        provider,
        configuration: {},
      });

      expect(result.isRight()).toBe(true);
    }

    const invalidProviders = ['uber-eats', 'rappi', 'invalid'];

    for (const provider of invalidProviders) {
      const result = await sut.execute({
        companyId: company.id.toString(),
        provider,
        configuration: {},
      });

      expect(result.isLeft()).toBe(true);
      expect(result.value).toBeInstanceOf(BadFormattedError);
    }
  });
});
