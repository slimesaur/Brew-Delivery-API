import { makeCompany } from 'test/factories/make-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { ToggleCompanyUseCase } from './toggle-company';

let companysRepository: InMemoryCompaniesRepository;
let sut: ToggleCompanyUseCase;

describe('Toggle Company', () => {
  beforeEach(async () => {
    companysRepository = new InMemoryCompaniesRepository();
    sut = new ToggleCompanyUseCase(companysRepository);
  });

  it('should be able to desactive a company', async () => {
    const company = makeCompany();

    await companysRepository.create(company);

    const result = await sut.execute({
      companyId: company.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.company.props.deletedAt).toBeDefined();
  });

  it('should be able to active a company', async () => {
    const company = makeCompany();

    await companysRepository.create(company);

    await sut.execute({
      companyId: company.id.toValue(),
    });

    const result = await sut.execute({
      companyId: company.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.company.props.deletedAt).toBeNull();
  });
});
