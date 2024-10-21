import { NotPossibleSendCodeError, WrongCredentialsError } from '@/core/errors';
import { FakeAuthenticator } from 'test/auth/fake-authenticator';
import { makeUser } from 'test/factories/make-user';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { AuthenticateRequestCodeUseCase } from './authenticate-request-code';

let inMemoryUsersRepository: InMemoryUsersRepository;
let fakeAuthenticator: FakeAuthenticator;

let sut: AuthenticateRequestCodeUseCase;

describe('Authenticate Request Code', () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    fakeAuthenticator = new FakeAuthenticator();

    sut = new AuthenticateRequestCodeUseCase(
      inMemoryUsersRepository,
      fakeAuthenticator,
    );
  });

  it('should be able to request a code', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      email: user.get('email'),
      mode: 'email',
    });

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual(null);
  });

  it('should not be able to request a code with a non-existent user', async () => {
    const result = await sut.execute({
      email: 'invalid-email',
      mode: 'email',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(WrongCredentialsError);
  });

  it('should not be able to request a code with an invalid mode', async () => {
    const user = makeUser();

    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      email: user.get('email'),
      mode: 'invalid-mode' as 'email',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(NotPossibleSendCodeError);
  });

  it('should not be able to request a code with an inactive user', async () => {
    const user = makeUser({ isBlocked: true });

    inMemoryUsersRepository.items.push(user);

    const result = await sut.execute({
      email: user.get('email'),
      mode: 'email',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(WrongCredentialsError);
  });
});
