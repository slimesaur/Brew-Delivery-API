import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { expect, describe, it, beforeEach } from 'vitest';
import { EditCompanyUseCase } from './edit-company';
import { makeCompany } from 'test/factories/make-company';

let companysRepository: InMemoryCompaniesRepository;
let sut: EditCompanyUseCase;

describe('Edit Company', () => {
  beforeEach(async () => {
    companysRepository = new InMemoryCompaniesRepository();
    sut = new EditCompanyUseCase(companysRepository);
  });

  it('should be able to update a company', async () => {
    const company = makeCompany();

    await companysRepository.create(company);

    company.name += ' updated';

    const result = await sut.execute({
      companyId: company.id.toValue(),
      name: company.name,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.company?.name).toBe(company.name);
  });
});
