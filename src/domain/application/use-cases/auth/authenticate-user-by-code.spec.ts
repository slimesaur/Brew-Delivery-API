import { WrongCredentialsError } from '@/core/errors';
import { FakeAuthenticator } from 'test/auth/fake-authenticator';
import { FakeEncrypter } from 'test/cryptography/fake-encrypter';
import { makeUser } from 'test/factories/make-user';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { AuthenticateByCodeCodeUseCase } from './authenticate-user-by-code';

let inMemoryUsersRepository: InMemoryUsersRepository;
let fakeAuthenticator: FakeAuthenticator;
let encrypter: FakeEncrypter;

let sut: AuthenticateByCodeCodeUseCase;

describe('Authenticate User by Code', () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    fakeAuthenticator = new FakeAuthenticator();
    encrypter = new FakeEncrypter();

    sut = new AuthenticateByCodeCodeUseCase(
      inMemoryUsersRepository,
      fakeAuthenticator,
      encrypter,
    );
  });

  it('should be able to authenticate a user with code', async () => {
    const user = makeUser();

    const code = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, '0');

    inMemoryUsersRepository.items.push(user);
    fakeAuthenticator.codes.push({ user, code });

    const result = await sut.execute({
      email: user.get('email'),
      code: code,
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
      user: expect.any(Object),
    });
  });

  it('should not be able to authenticate a user with an invalid code', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      email: user.get('email'),
      code: 'invalid-code',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(WrongCredentialsError);
  });

  it('should not be able to authenticate a user with a non-existent user', async () => {
    const result = await sut.execute({
      email: 'invalid-email',
      code: 'invalid-code',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(WrongCredentialsError);
  });

  it('should not be able to authenticate a user with an another user code', async () => {
    const user = makeUser();
    const anotherUser = makeUser();

    const code = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, '0');

    inMemoryUsersRepository.items.push(user);
    fakeAuthenticator.codes.push({ user: anotherUser, code });

    const result = await sut.execute({
      email: user.get('email'),
      code: code,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(WrongCredentialsError);
  });

  it('should not be able to authenticate a user with an inactive user', async () => {
    const user = makeUser({ isBlocked: true });

    inMemoryUsersRepository.items.push(user);

    const code = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, '0');

    fakeAuthenticator.codes.push({ user, code });

    const result = await sut.execute({
      email: user.get('email'),
      code: code,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(WrongCredentialsError);
  });
});
