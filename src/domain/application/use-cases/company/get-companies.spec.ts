import { makeCompany } from 'test/factories/make-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { GetCompaniesUseCase } from './get-companies';

let companysRepository: InMemoryCompaniesRepository;
let sut: GetCompaniesUseCase;

describe('Get Companies', () => {
  beforeEach(async () => {
    companysRepository = new InMemoryCompaniesRepository();
    sut = new GetCompaniesUseCase(companysRepository);
  });

  it('should be able to update a company', async () => {
    const companies = [makeCompany(), makeCompany(), makeCompany()];

    await Promise.all(
      companies.map((company) => companysRepository.create(company)),
    );

    const result = await sut.execute();

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.data.length).toBe(companies.length);
    expect(result.value.page).toBe(1);
    expect(result.value.total).toBe(companies.length);
  });
});
