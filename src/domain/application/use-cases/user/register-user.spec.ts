import { RegisterUserUseCase } from './register-user';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { FakeHasher } from 'test/cryptography/fake-hasher';
import { FakeDocumentValidator } from 'test/validator/fake-document-validator';
import { makeUser } from 'test/factories/make-user';
import { EmailBadFormattedError, UserWithDocumentInvalid } from '@/core/errors';

let inMemoryUsersRepository: InMemoryUsersRepository;
let fakeHasher: FakeHasher;
let fakeDocumentValidator: FakeDocumentValidator;

let sut: RegisterUserUseCase;

describe('Register User', () => {
  beforeEach(() => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    fakeHasher = new FakeHasher();
    fakeDocumentValidator = new FakeDocumentValidator();

    sut = new RegisterUserUseCase(
      inMemoryUsersRepository,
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
});
