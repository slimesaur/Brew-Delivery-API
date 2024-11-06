import { EmailBadFormattedError } from '@/core/errors';
import { makeCompany } from 'test/factories/make-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { FakeDocumentValidator } from 'test/validator/fake-document-validator';

import { RegisterCompanyUseCase } from './register-company';

let inMemoryCompaniesRepository: InMemoryCompaniesRepository;
let fakeDocumentValidator: FakeDocumentValidator;

let sut: RegisterCompanyUseCase;

describe('Register Company', () => {
  beforeEach(() => {
    inMemoryCompaniesRepository = new InMemoryCompaniesRepository();
    fakeDocumentValidator = new FakeDocumentValidator();

    sut = new RegisterCompanyUseCase(
      inMemoryCompaniesRepository,
      fakeDocumentValidator,
    );
  });

  it('should be able to register a new company', async () => {
    const company = makeCompany();
    const result = await sut.execute({
      ...company.props,
      tax: company.props.tax.float,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      company: inMemoryCompaniesRepository.items[0],
    });
  });
  it('should not be able to register a company with an invalid email', async () => {
    const company = makeCompany({
      email: 'invalid-email',
    });

    const result = await sut.execute({
      ...company.props,
      tax: company.props.tax.float,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(EmailBadFormattedError);
  });
});
