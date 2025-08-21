import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import { AuthIntegration } from '@/domain/application/integrations';
import { makeCompany } from 'test/factories/make-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';

import { ProcessIntegrationRequestUseCase } from './process-integration-request';

class MockAuthIntegration extends AuthIntegration {
  configureCredentials = vi.fn();
  generateAuthorizationUrl = vi.fn();
  isAuthenticated = vi.fn();
  authenticate = vi.fn();
  callback = vi.fn();
  getProviderConfigurations = vi.fn();
  request = vi.fn();
  getNames = vi.fn();
  name = 'mock';
}

describe('ProcessIntegrationRequestUseCase', () => {
  let sut: ProcessIntegrationRequestUseCase;
  let companiesRepository: InMemoryCompaniesRepository;
  let authIntegration: MockAuthIntegration;

  beforeEach(() => {
    companiesRepository = new InMemoryCompaniesRepository();
    authIntegration = new MockAuthIntegration();
    sut = new ProcessIntegrationRequestUseCase(
      companiesRepository,
      authIntegration,
    );
  });

  it('should return error when company does not exist', async () => {
    const result = await sut.execute({
      companyId: 'non-existent',
      provider: 'bling',
      action: 'getVendors',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should return error when provider is invalid', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'invalid-provider',
      action: 'getVendors',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(BadFormattedError);
  });

  it('should process request successfully for valid provider', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    authIntegration.request.mockResolvedValue({
      success: true,
      data: [
        { id: 1, name: 'Vendor 1' },
        { id: 2, name: 'Vendor 2' },
      ],
    });

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'bling-orders',
      action: 'getVendors',
      params: { limit: 10 },
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      success: true,
      data: [
        { id: 1, name: 'Vendor 1' },
        { id: 2, name: 'Vendor 2' },
      ],
    });

    expect(authIntegration.request).toHaveBeenCalledWith({
      provider: 'bling-orders',
      company,
      action: 'getVendors',
      params: { limit: 10 },
    });
  });

  it('should handle integration errors gracefully', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    authIntegration.request.mockRejectedValue(
      new Error('Integration API error'),
    );

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'bling',
      action: 'getVendors',
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      success: false,
      error: 'Integration API error',
    });
  });

  it('should work with all valid providers', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const validProviders = [
      'ifood',
      'bling',
      'bling-orders',
      'bling-inventory',
      'foody-delivery',
    ];

    authIntegration.request.mockResolvedValue({
      success: true,
      data: [],
    });

    for (const provider of validProviders) {
      const result = await sut.execute({
        companyId: company.id.toString(),
        provider,
        action: 'test',
      });

      expect(result.isRight()).toBe(true);
    }
  });
});
