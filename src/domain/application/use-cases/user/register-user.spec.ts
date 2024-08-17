import { RegisterUserUseCase } from './register-user';

import {
  EmailBadFormattedError,
  UserWithDataBannedError,
  UserWithDocumentInvalid,
} from '@/core/errors';

import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { InMemoryBansRepository } from 'test/repositories/in-memory-bans-repository';
import { FakeDocumentValidator } from 'test/validator/fake-document-validator';
import { FakeHasher } from 'test/cryptography/fake-hasher';
import { makeUser } from 'test/factories/make-user';
import { makeBan } from 'test/factories/make-ban';

let inMemoryUsersRepository: InMemoryUsersRepository;
let inMemoryBansRepository: InMemoryBansRepository;
let fakeHasher: FakeHasher;
let fakeDocumentValidator: FakeDocumentValidator;

let sut: RegisterUserUseCase;

describe('Register User', () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    inMemoryBansRepository = new InMemoryBansRepository();
    fakeHasher = new FakeHasher();
    fakeDocumentValidator = new FakeDocumentValidator();

    sut = new RegisterUserUseCase(
      inMemoryUsersRepository,
      inMemoryBansRepository,
      fakeHasher,
      fakeDocumentValidator,
    );
  });

  it('should be able to register a new user', async () => {
    const result = await sut.execute(
      makeUser({
        name: 'John Doe',
        email: 'johndoe@example.com',
        phone: '123456789',
        password: '123456',
      }).props,
    );

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      user: inMemoryUsersRepository.items[0],
    });
  });

  it('should hash user password upon registration', async () => {
    const result = await sut.execute(
      makeUser({
        name: 'John Doe',
        email: 'johndoe@example.com',
        phone: '123456789',
        password: '123456',
      }).props,
    );

    const hashedPassword = await fakeHasher.hash('123456');

    expect(result.isRight()).toBe(true);
    expect(inMemoryUsersRepository.items[0].get('password')).toEqual(
      hashedPassword,
    );
  });

  it('should not be able to register a user with an invalid document', async () => {
    const result = await sut.execute(
      makeUser({
        document: '444',
      }).props,
    );

    expect(result.isLeft()).toBe(true);
    expect(result.value).instanceOf(UserWithDocumentInvalid);
  });

  it('should not be able to register a user with an invalid email', async () => {
    const result = await sut.execute(
      makeUser({
        email: 'invalid-email',
      }).props,
    );

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(EmailBadFormattedError);
  });

  it('should not be able to register a user with a banned document', async () => {
    const ban = makeBan({ type: 'DOCUMENT' });

    inMemoryBansRepository.items.push(ban);

    const result = await sut.execute(
      makeUser({
        document: ban.props.value,
      }).props,
    );

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithDataBannedError);
  });

  it('should not be able to register a user with a banned email', async () => {
    const ban = makeBan({ type: 'EMAIL' });

    inMemoryBansRepository.items.push(ban);

    const result = await sut.execute(
      makeUser({
        email: ban.props.value,
      }).props,
    );

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithDataBannedError);
  });

  it('should not be able to register a user with a banned phone', async () => {
    const ban = makeBan({ type: 'PHONE' });

    inMemoryBansRepository.items.push(ban);

    const result = await sut.execute(
      makeUser({
        phone: ban.props.value,
      }).props,
    );

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithDataBannedError);
  });
});
