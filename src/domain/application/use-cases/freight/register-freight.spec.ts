import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { makeCompany } from 'test/factories/make-company';
import { makeFreight } from 'test/factories/make-freight';
import { makeUser } from 'test/factories/make-user';
import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { InMemoryFreightsRepository } from 'test/repositories/in-memory-freights-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { RegisterFreightUseCase } from './register-freight';

let inMemoryFreightsRepository: InMemoryFreightsRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;
let inMemoryCompaniesRepository: InMemoryCompaniesRepository;

let sut: RegisterFreightUseCase;

describe('Register Freight', () => {
  beforeEach(() => {
    inMemoryFreightsRepository = new InMemoryFreightsRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    inMemoryCompaniesRepository = new InMemoryCompaniesRepository();

    sut = new RegisterFreightUseCase(
      inMemoryFreightsRepository,
      inMemoryUsersRepository,
      inMemoryCompaniesRepository,
    );
  });

  it('should be able to register a new freight', async () => {
    const company = makeCompany();
    const user = makeUser({ companyId: company.id });
    const freight = makeFreight({ companyId: company.id });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      maxDistance: freight.props.maxDistance,
      otherValues: Object.keys(freight.props.otherValues).reduce((acc, key) => {
        return {
          ...acc,
          [key]: freight.props.otherValues[key].float,
        };
      }, {}),
      baseValue: freight.props.baseValue.float,
      perKmValue: freight.props.perKmValue.float,
      companyId: freight.props.companyId?.toString(),
      createdBy: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      freight: inMemoryFreightsRepository.items[0],
    });
  });

  it('should not be able to register a new freight if the user does not exist', async () => {
    const company = makeCompany();
    const user = makeUser({ companyId: company.id });
    const freight = makeFreight({ companyId: company.id });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      maxDistance: freight.props.maxDistance,
      otherValues: Object.keys(freight.props.otherValues).reduce((acc, key) => {
        return {
          ...acc,
          [key]: freight.props.otherValues[key].float,
        };
      }, {}),
      baseValue: freight.props.baseValue.float,
      perKmValue: freight.props.perKmValue.float,
      companyId: freight.props.companyId?.toString(),
      createdBy: 'invalid-user-id',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to register a new freight if the company does not exist', async () => {
    const freight = makeFreight();
    const company = makeCompany();
    const user = makeUser({ companyId: company.id });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      maxDistance: freight.props.maxDistance,
      otherValues: Object.keys(freight.props.otherValues).reduce((acc, key) => {
        return {
          ...acc,
          [key]: freight.props.otherValues[key].float,
        };
      }, {}),
      baseValue: freight.props.baseValue.float,
      perKmValue: freight.props.perKmValue.float,
      companyId: freight.props.companyId?.toString(),
      createdBy: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to register a new freight if the user does not have permission', async () => {
    const company = makeCompany();
    const user = makeUser();
    const freight = makeFreight({ companyId: company.id });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      maxDistance: freight.props.maxDistance,
      otherValues: Object.keys(freight.props.otherValues).reduce((acc, key) => {
        return {
          ...acc,
          [key]: freight.props.otherValues[key].float,
        };
      }, {}),
      baseValue: freight.props.baseValue.float,
      perKmValue: freight.props.perKmValue.float,
      companyId: freight.props.companyId?.toString(),
      createdBy: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not be able to register a new freight if the company does not match the user company', async () => {
    const company = makeCompany();
    const company2 = makeCompany();
    const user = makeUser({ companyId: company.id });
    const freight = makeFreight({ companyId: company2.id });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryCompaniesRepository.items.push(company2);
    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      maxDistance: freight.props.maxDistance,
      otherValues: Object.keys(freight.props.otherValues).reduce((acc, key) => {
        return {
          ...acc,
          [key]: freight.props.otherValues[key].float,
        };
      }, {}),
      baseValue: freight.props.baseValue.float,
      perKmValue: freight.props.perKmValue.float,
      companyId: freight.props.companyId?.toString(),
      createdBy: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should be able to update a freight if it already exists', async () => {
    const company = makeCompany();
    const user = makeUser({ companyId: company.id });
    const freight = makeFreight({ companyId: company.id });

    inMemoryCompaniesRepository.items.push(company);
    inMemoryUsersRepository.items.push(user);
    inMemoryFreightsRepository.items.push(freight);

    const result = await sut.execute({
      maxDistance: freight.props.maxDistance,
      otherValues: Object.keys(freight.props.otherValues).reduce((acc, key) => {
        return {
          ...acc,
          [key]: freight.props.otherValues[key].float,
        };
      }, {}),
      baseValue: freight.props.baseValue.float,
      perKmValue: freight.props.perKmValue.float,
      companyId: freight.props.companyId?.toString(),
      createdBy: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      freight: inMemoryFreightsRepository.items[0],
    });
  });
});
