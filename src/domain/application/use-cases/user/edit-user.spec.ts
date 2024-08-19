import { EditUserUseCase } from './edit-user';

import {
  AlreadyExistsError,
  EmailBadFormattedError,
  PhoneBadFormattedError,
  ResourceNotFoundError,
  UserWithDocumentInvalid,
  UserWithoutPermissionError,
} from '@/core/errors';

import { InMemoryCompaniesRepository } from 'test/repositories/in-memory-companies-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { FakeDocumentValidator } from 'test/validator/fake-document-validator';
import { FakeHasher } from 'test/cryptography/fake-hasher';
import { makeCompany } from 'test/factories/make-company';
import { makeUser } from 'test/factories/make-user';
import { DeleteBanUseCase, RegisterBanUseCase } from '../ban';

let inMemoryUsersRepository: InMemoryUsersRepository;
let inMemoryCompaniesRepository: InMemoryCompaniesRepository;
let fakeHasher: FakeHasher;
let fakeDocumentValidator: FakeDocumentValidator;
let mockRegisterBan: RegisterBanUseCase;
let mockDeleteBan: DeleteBanUseCase;

let sut: EditUserUseCase;

describe('Edit Company', () => {
  beforeEach(async () => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    inMemoryCompaniesRepository = new InMemoryCompaniesRepository();
    fakeHasher = new FakeHasher();
    fakeDocumentValidator = new FakeDocumentValidator();
    mockDeleteBan = {
      execute: vi.fn(),
    } as unknown as DeleteBanUseCase;
    mockRegisterBan = {
      execute: vi.fn(),
    } as unknown as RegisterBanUseCase;

    sut = new EditUserUseCase(
      inMemoryUsersRepository,
      inMemoryCompaniesRepository,
      fakeHasher,
      fakeDocumentValidator,
      mockRegisterBan,
      mockDeleteBan,
    );
  });

  it('should be able to update a user', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const name = 'new name';

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: user.id.toString(),
      name,
    });

    if (response.isLeft()) {
      expect(response.isRight()).toBe(false);
      return;
    }

    expect(response.isRight()).toBeTruthy();
    expect(response.value.user.props.name).toBe(name);
  });

  it('should not be able to update a user with a document invalid', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const document = 'invalid document';

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: user.id.toString(),
      document,
    });

    if (response.isRight()) {
      expect(response.isLeft()).toBe(false);
      return;
    }

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(UserWithDocumentInvalid);
  });

  it('should not be able to update a user with a email already exists', async () => {
    const user = makeUser();
    const user2 = makeUser();

    inMemoryUsersRepository.items.push(user, user2);

    const email = user2.get('email');

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: user.id.toString(),
      email,
    });

    if (response.isRight()) {
      expect(response.isLeft()).toBe(false);
      return;
    }

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(AlreadyExistsError);
  });

  it('should not be able to update a user with a email invalid', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const email = 'invalid email';

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: user.id.toString(),
      email,
    });

    if (response.isRight()) {
      expect(response.isLeft()).toBe(false);
      return;
    }

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(EmailBadFormattedError);
  });

  it('should not be able to update a user with a phone invalid', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const phone = 'invalid phone';

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: user.id.toString(),
      phone,
    });

    if (response.isRight()) {
      expect(response.isLeft()).toBe(false);
      return;
    }

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(PhoneBadFormattedError);
  });

  it('should not be able to update a user with a user not found', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const response = await sut.execute({
      userId: 'invalid id',
      updatedBy: user.id.toString(),
    });

    if (response.isRight()) {
      expect(response.isLeft()).toBe(false);
      return;
    }

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to update a user with a user not found', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: 'invalid id',
    });

    if (response.isRight()) {
      expect(response.isLeft()).toBe(false);
      return;
    }

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should be able to update a user with a user banned', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: user.id.toString(),
      isBlocked: true,
    });

    if (response.isLeft()) {
      expect(response.isRight()).toBe(false);
      return;
    }

    expect(response.isRight()).toBeTruthy();
    expect(response.value.user.props.isBlocked).toBe(true);
  });

  it('should not be able to update a user with a invalid company', async () => {
    const user = makeUser();
    const updatedBy = makeUser({ isAdmin: true });

    inMemoryUsersRepository.items.push(user);
    inMemoryUsersRepository.items.push(updatedBy);

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: updatedBy.id.toString(),
      companyId: 'invalid company',
    });

    if (response.isRight()) {
      expect(response.isLeft()).toBe(false);
      return;
    }

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(ResourceNotFoundError);
  });

  it('should not be able to update a user with a user without permission', async () => {
    const user = makeUser();
    const updatedBy = makeUser();

    inMemoryUsersRepository.items.push(user);
    inMemoryUsersRepository.items.push(updatedBy);

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: updatedBy.id.toString(),
      isAdmin: true,
    });

    if (response.isRight()) {
      expect(response.isLeft()).toBe(false);
      return;
    }

    expect(response.isLeft()).toBeTruthy();
    expect(response.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should be able to update a user with a valid company', async () => {
    const user = makeUser();
    const updatedBy = makeUser({ isAdmin: true });
    const company = makeCompany();

    inMemoryUsersRepository.items.push(user);
    inMemoryUsersRepository.items.push(updatedBy);
    inMemoryCompaniesRepository.items.push(company);

    const response = await sut.execute({
      userId: user.id.toString(),
      updatedBy: updatedBy.id.toString(),
      companyId: company.id.toString(),
    });

    if (response.isLeft()) {
      expect(response.isRight()).toBe(false);
      return;
    }

    expect(response.isRight()).toBeTruthy();
    expect(
      response.value.user.props.companyId?.equals(company.id),
    ).toBeTruthy();
    expect(response.value.user.props.isEmployee).toBeTruthy();
  });
});
