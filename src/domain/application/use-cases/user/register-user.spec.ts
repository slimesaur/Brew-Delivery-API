import { RegisterUserUseCase } from './register-user';

import {
  AlreadyExistsError,
  EmailBadFormattedError,
  PhoneBadFormattedError,
  ResourceNotFoundError,
  UserWithDataBannedError,
  UserWithDocumentInvalid,
  UserWithoutPermissionError,
} from '@/core/errors';

import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { InMemoryBansRepository } from 'test/repositories/in-memory-bans-repository';
import { FakeDocumentValidator } from 'test/validator/fake-document-validator';
import { FakeHasher } from 'test/cryptography/fake-hasher';
import { makeUser } from 'test/factories/make-user';
import { makeBan } from 'test/factories/make-ban';
import { makeCompany } from 'test/factories/make-company';

let inMemoryUsersRepository: InMemoryUsersRepository;
let inMemoryBansRepository: InMemoryBansRepository;
let inMemoryCompaniesRepository: InMemoryCompaniesRepository;
let fakeHasher: FakeHasher;
let fakeDocumentValidator: FakeDocumentValidator;

let sut: RegisterUserUseCase;

describe('Register User', () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    inMemoryBansRepository = new InMemoryBansRepository();
    inMemoryCompaniesRepository = new InMemoryCompaniesRepository();
    fakeHasher = new FakeHasher();
    fakeDocumentValidator = new FakeDocumentValidator();

    sut = new RegisterUserUseCase(
      inMemoryUsersRepository,
      inMemoryBansRepository,
      inMemoryCompaniesRepository,
      fakeHasher,
      fakeDocumentValidator,
    );
  });

  it('should be able to register a new user', async () => {
    const user = makeUser();

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      user: inMemoryUsersRepository.items[0],
    });
  });

  it('should hash user password upon registration', async () => {
    const user = makeUser();

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    const hashedPassword = await fakeHasher.hash(user.get('password'));

    expect(result.isRight()).toBe(true);
    expect(inMemoryUsersRepository.items[0].get('password')).toEqual(
      hashedPassword,
    );
  });

  it('should not be able to register a user with an invalid document', async () => {
    const user = makeUser({
      document: 'invalid-document',
    });

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).instanceOf(UserWithDocumentInvalid);
  });

  it('should not be able to register a user with an invalid email', async () => {
    const user = makeUser({
      email: 'invalid-email',
    });

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(EmailBadFormattedError);
  });

  it('should not be able to register a user with an invalid phone', async () => {
    const user = makeUser({
      phone: 'invalid-phone',
    });

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(PhoneBadFormattedError);
  });

  it('should not be able to register a user with a banned document', async () => {
    const ban = makeBan({ type: 'DOCUMENT' });

    inMemoryBansRepository.items.push(ban);

    const user = makeUser({ document: ban.props.value });

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithDataBannedError);
  });

  it('should not be able to register a user with a banned email', async () => {
    const ban = makeBan({ type: 'EMAIL' });

    inMemoryBansRepository.items.push(ban);

    const user = makeUser({ email: ban.props.value });

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithDataBannedError);
  });

  it('should not be able to register a user with a banned phone', async () => {
    const ban = makeBan({ type: 'PHONE' });

    inMemoryBansRepository.items.push(ban);

    const user = makeUser({ phone: ban.props.value });

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithDataBannedError);
  });

  it('should not be able to register a user with an already registered email', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      ...user.props,
      createdBy: null,
      companyId: null,
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(AlreadyExistsError);
  });

  it('should be able to register a admin user', async () => {
    const createdBy = makeUser({ isAdmin: true });
    inMemoryUsersRepository.items.push(createdBy);

    const user = makeUser({ isAdmin: true });

    const result = await sut.execute({
      ...user.props,
      createdBy: createdBy.id.toString(),
      companyId: null,
      isAdmin: true,
    });

    if (result.isLeft()) {
      expect(result.value).not.toBeInstanceOf(Error);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.user.get('isAdmin')).toBe(true);
  });

  it('should be able to register an employee user', async () => {
    const createdBy = makeUser({ isAdmin: true });
    inMemoryUsersRepository.items.push(createdBy);

    const company = makeCompany();
    inMemoryCompaniesRepository.items.push(company);

    const user = makeUser();

    const result = await sut.execute({
      ...user.props,
      createdBy: createdBy.id.toString(),
      companyId: company.id.toString(),
      isAdmin: false,
    });

    if (result.isLeft()) {
      expect(result.value).not.toBeInstanceOf(Error);
      return;
    }

    expect(result.isRight()).toBe(true);
    expect(result.value.user.get('isAdmin')).toBe(false);
    expect(result.value.user.get('isEmployee')).toBe(true);
  });

  it('should not be able to register a employee user with an invalid company', async () => {
    const createdBy = makeUser({ isAdmin: true });
    inMemoryUsersRepository.items.push(createdBy);

    const user = makeUser({ isAdmin: false });

    const result = await sut.execute({
      ...user.props,
      createdBy: createdBy.id.toString(),
      companyId: 'invalid-company',
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to register a employee user with an invalid admin', async () => {
    const createdBy = makeUser({ isAdmin: false });
    inMemoryUsersRepository.items.push(createdBy);

    const company = makeCompany();
    inMemoryCompaniesRepository.items.push(company);

    const user = makeUser({ isAdmin: false });

    const result = await sut.execute({
      ...user.props,
      createdBy: createdBy.id.toString(),
      companyId: company.id.toString(),
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not be able to register a employee user with an inexistent admin', async () => {
    const company = makeCompany();
    inMemoryCompaniesRepository.items.push(company);

    const user = makeUser({ isAdmin: false });

    const result = await sut.execute({
      ...user.props,
      createdBy: company.id.toString(),
      companyId: company.id.toString(),
      isAdmin: false,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(ResourceNotFoundError);
  });
});
