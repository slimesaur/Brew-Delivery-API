import { UserWithoutPermissionError } from '@/core/errors';
import { makeCompany } from 'test/factories/make-company';
import { makeUser } from 'test/factories/make-user';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { expect, describe, it, beforeEach } from 'vitest';

import { ToggleStatusCompanyUseCase } from './toggle-status-company';

let companysRepository: InMemoryCompaniesRepository;
let usersRepository: InMemoryUsersRepository;
let sut: ToggleStatusCompanyUseCase;

describe('Toggle Company', () => {
  beforeEach(async () => {
    companysRepository = new InMemoryCompaniesRepository();
    usersRepository = new InMemoryUsersRepository();
    sut = new ToggleStatusCompanyUseCase(companysRepository, usersRepository);
  });

  it('should be able to desactive a company', async () => {
    const company = makeCompany({ isOpen: true });
    const user = makeUser({ isAdmin: true });

    await companysRepository.create(company);
    await usersRepository.create(user);

    const result = await sut.execute({
      companyId: company.id.toValue(),
      userId: user.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.company.props.isOpen).toBe(false);
  });

  it('should be able to active a company', async () => {
    const company = makeCompany({ isOpen: true });
    const user = makeUser({ isAdmin: true });

    await companysRepository.create(company);
    await usersRepository.create(user);

    await sut.execute({
      companyId: company.id.toValue(),
      userId: user.id.toValue(),
    });

    const result = await sut.execute({
      companyId: company.id.toValue(),
      userId: user.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.company.props.isOpen).toBe(true);
  });

  it('should be able to active a company with employee permission', async () => {
    const company = makeCompany({ isOpen: true });
    const user = makeUser({ isAdmin: false, companyId: company.id });

    await companysRepository.create(company);
    await usersRepository.create(user);

    const result = await sut.execute({
      companyId: company.id.toValue(),
      userId: user.id.toValue(),
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.company.props.isOpen).toBe(false);
  });
  it('should not be able to active a company without permission', async () => {
    const company = makeCompany();
    const user = makeUser({ isAdmin: false });

    await companysRepository.create(company);
    await usersRepository.create(user);

    const result = await sut.execute({
      companyId: company.id.toValue(),
      userId: user.id.toValue(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });
});
