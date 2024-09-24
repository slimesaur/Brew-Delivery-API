import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { AuthenticateRefreshTokenUseCase } from './authenticate-refresh-token';
import { makeUser } from 'test/factories/make-user';
import { FakeEncrypter } from 'test/cryptography/fake-encrypter';
import {
  InvalidTokenError,
  NotPossibleSendCodeError,
  TokenExpiredError,
  WrongCredentialsError,
} from '@/core/errors';

let inMemoryUsersRepository: InMemoryUsersRepository;
let fakeEncrypter: FakeEncrypter;

let sut: AuthenticateRefreshTokenUseCase;

describe('Authenticate Refresh Token', () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    fakeEncrypter = new FakeEncrypter();

    sut = new AuthenticateRefreshTokenUseCase(
      inMemoryUsersRepository,
      fakeEncrypter,
    );
  });

  it('should return an error if the user does not exist', async () => {
    const user = makeUser();

    const accessToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'access',
    );
    const refreshToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'refresh',
    );

    const result = await sut.execute({
      accessToken,
      refreshToken,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(WrongCredentialsError);
  });

  it('should return an error if the refresh token is invalid', async () => {
    const user = makeUser();
    await inMemoryUsersRepository.items.push(user);

    const accessToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'access',
    );
    const refreshToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'access',
    );

    const result = await sut.execute({
      accessToken,
      refreshToken,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(InvalidTokenError);
  });

  it('should return a new access token and refresh token', async () => {
    const user = makeUser();
    inMemoryUsersRepository.items.push(user);

    const accessToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'access',
    );
    const refreshToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'refresh',
    );

    const result = await sut.execute({
      accessToken,
      refreshToken,
    });

    if (result.isLeft()) {
      expect(result.value).toBe(2);
    }

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
      user: expect.any(Object),
    });
  });

  it('should return a new access token and refresh token with access token expired', async () => {
    const user = makeUser();
    inMemoryUsersRepository.items.push(user);

    let accessToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'access',
    );

    const json = JSON.parse(accessToken);

    json.expires_in = new Date().getTime() - 1000;

    accessToken = JSON.stringify(json);

    const refreshToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'refresh',
    );

    const result = await sut.execute({
      accessToken,
      refreshToken,
    });

    if (result.isLeft()) {
      expect(result.value).toBe(2);
    }

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
      user: expect.any(Object),
    });
  });

  it('should return an error if the user is inactive', async () => {
    const user = makeUser({ isBlocked: true });
    inMemoryUsersRepository.items.push(user);

    const accessToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'access',
    );
    const refreshToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'refresh',
    );

    const result = await sut.execute({
      accessToken,
      refreshToken,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(WrongCredentialsError);
  });

  it('should return an error if the used a refresh token that was already invalidated', async () => {
    const user = makeUser();
    inMemoryUsersRepository.items.push(user);

    const accessToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'access',
    );
    const refreshToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'refresh',
    );

    const result = await sut.execute({
      accessToken,
      refreshToken,
    });

    if (result.isLeft()) {
      expect(result.value).toBe(2);
    }

    expect(result.isRight()).toBe(true);
    expect(result.value).toEqual({
      accessToken: expect.any(String),
      refreshToken: expect.any(String),
      user: expect.any(Object),
    });

    const result2 = await sut.execute({
      accessToken,
      refreshToken,
    });

    expect(result2.isLeft()).toBe(true);
    expect(result2.value).toBeInstanceOf(InvalidTokenError);
  });

  it('should return an error if the used a refresh token expired', async () => {
    const user = makeUser();
    inMemoryUsersRepository.items.push(user);

    const accessToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'access',
    );
    const refreshToken = await fakeEncrypter.encrypt(
      { sub: user.id.toString() },
      'refresh',
    );

    const json = JSON.parse(refreshToken);

    json.expires_in = new Date().getTime() - 10000;

    const refreshTokenExpired = JSON.stringify(json);

    const result = await sut.execute({
      accessToken,
      refreshToken: refreshTokenExpired,
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(TokenExpiredError);
  });
});
