import { makeCompany } from 'test/factories/make-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { FakeDocumentValidator } from 'test/validator/fake-document-validator';
import { expect, describe, it, beforeEach } from 'vitest';

import { EditCompanyUseCase } from './edit-company';

let companysRepository: InMemoryCompaniesRepository;
let documentValidator: FakeDocumentValidator;
let sut: EditCompanyUseCase;

describe('Edit Company', () => {
  beforeEach(async () => {
    companysRepository = new InMemoryCompaniesRepository();
    documentValidator = new FakeDocumentValidator();
    sut = new EditCompanyUseCase(companysRepository, documentValidator);
  });

  it('should be able to update a company', async () => {
    const company = makeCompany();

    await companysRepository.create(company);

    const name = company.props.name + ' updated';

    const result = await sut.execute({
      companyId: company.id.toValue(),
      name: name,
      city: company.props.city,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value?.company?.props.name).toBe(name);
  });
});
