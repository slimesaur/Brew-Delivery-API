import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import { AuthIntegration } from '@/domain/application/integrations';
import { makeCompany } from 'test/factories/make-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';

import { GenerateIntegrationAuthUrlUseCase } from './generate-integration-auth-url';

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

describe('GenerateIntegrationAuthUrlUseCase', () => {
  let sut: GenerateIntegrationAuthUrlUseCase;
  let companiesRepository: InMemoryCompaniesRepository;
  let authIntegration: MockAuthIntegration;

  beforeEach(() => {
    companiesRepository = new InMemoryCompaniesRepository();
    authIntegration = new MockAuthIntegration();
    authIntegration.getNames.mockReturnValue([
      'ifood',
      'bling',
      'bling-orders',
      'bling-inventory',
      'foody-delivery',
    ]);
    sut = new GenerateIntegrationAuthUrlUseCase(
      companiesRepository,
      authIntegration,
    );
  });

  it('should return error when company does not exist', async () => {
    const result = await sut.execute({
      companyId: 'non-existent',
      provider: 'bling',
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
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(BadFormattedError);
  });

  it('should generate authorization URL successfully', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    const mockAuthUrl =
      'https://bling.com.br/auth?client_id=123&redirect_uri=callback';
    authIntegration.generateAuthorizationUrl.mockResolvedValue(mockAuthUrl);

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'bling-orders',
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      authUrl: mockAuthUrl,
    });

    expect(authIntegration.generateAuthorizationUrl).toHaveBeenCalledWith({
      provider: 'bling-orders',
      company,
    });
  });

  it('should return error when authorization URL is null', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    authIntegration.generateAuthorizationUrl.mockResolvedValue(null);

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'bling',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(BadFormattedError);
  });

  it('should handle integration service errors', async () => {
    const company = makeCompany();
    await companiesRepository.create(company);

    authIntegration.generateAuthorizationUrl.mockRejectedValue(
      new Error('Integration service error'),
    );

    const result = await sut.execute({
      companyId: company.id.toString(),
      provider: 'bling',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(BadFormattedError);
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

    authIntegration.generateAuthorizationUrl.mockResolvedValue(
      'https://example.com/auth',
    );

    for (const provider of validProviders) {
      const result = await sut.execute({
        companyId: company.id.toString(),
        provider,
      });

      expect(result.isRight()).toBe(true);
    }
  });
});
