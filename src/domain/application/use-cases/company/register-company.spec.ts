import { RegisterCompanyUseCase } from './register-company';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import {
  CompanyAlreadyExistsError,
  EmailBadFormattedError,
} from '@/core/errors';
import { makeCompany } from 'test/factories/make-company';

let inMemoryCompaniesRepository: InMemoryCompaniesRepository;

let sut: RegisterCompanyUseCase;

describe('Register Company', () => {
  beforeEach(() => {
    inMemoryCompaniesRepository = new InMemoryCompaniesRepository();

    sut = new RegisterCompanyUseCase(inMemoryCompaniesRepository);
  });

  it('should be able to register a new company', async () => {
    const result = await sut.execute(makeCompany());

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      company: inMemoryCompaniesRepository.items[0],
    });
  });
  it('should not be able to register a company with an invalid email', async () => {
    const result = await sut.execute(
      makeCompany({
        email: 'invalid-email',
      }),
    );

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(EmailBadFormattedError);
  });

  it('should not be able to register a company with an email that already exists', async () => {
    const company = makeCompany();

    await inMemoryCompaniesRepository.items.push(company);

    const result = await sut.execute(company);

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(CompanyAlreadyExistsError);
  });
});
