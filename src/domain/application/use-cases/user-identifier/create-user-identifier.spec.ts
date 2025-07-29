import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { AlreadyExistsError } from '@/core/errors';
import { UserIdentifier } from '@/domain/enterprise/entities';
import { makeUserIdentifier } from 'test/factories/make-user-identifier';
import { InMemoryUserIdentifiersRepository } from 'test/repositories/in-memory-user-identifiers-repository';
import { describe, it, expect, beforeEach } from 'vitest';

import { CreateUserIdentifierUseCase } from './create-user-identifier';

let userIdentifiersRepository: InMemoryUserIdentifiersRepository;
let sut: CreateUserIdentifierUseCase;

describe('CreateUserIdentifierUseCase', () => {
  beforeEach(() => {
    userIdentifiersRepository = new InMemoryUserIdentifiersRepository();
    sut = new CreateUserIdentifierUseCase(userIdentifiersRepository);
  });

  it('should create a user identifier successfully', async () => {
    // Act
    const result = await sut.execute({
      value: 'test@example.com',
      type: UserIdentifier.TYPES.EMAIL,
      userId: 'user-id',
      companyId: null,
    });

    // Assert
    expect(result.isRight()).toBe(true);
    expect(userIdentifiersRepository.items).toHaveLength(1);
    expect(userIdentifiersRepository.items[0].value).toBe('test@example.com');
    expect(userIdentifiersRepository.items[0].type).toBe(
      UserIdentifier.TYPES.EMAIL,
    );
  });

  it('should return AlreadyExistsError when identifier already exists', async () => {
    // Arrange
    const existingIdentifier = makeUserIdentifier({
      value: 'test@example.com',
      type: UserIdentifier.TYPES.EMAIL,
      userId: new UniqueEntityID('user-id'),
      companyId: null,
    });
    userIdentifiersRepository.items.push(existingIdentifier);

    // Act
    const result = await sut.execute({
      value: 'test@example.com',
      type: UserIdentifier.TYPES.EMAIL,
      userId: 'user-id',
      companyId: null,
    });

    // Assert
    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(AlreadyExistsError);
    expect(userIdentifiersRepository.items).toHaveLength(1); // No new item created
  });

  it('should create identifier with company scope', async () => {
    // Act
    const result = await sut.execute({
      value: 'ifood-customer-123',
      type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
      userId: 'user-id',
      companyId: 'company-id',
    });

    // Assert
    expect(result.isRight()).toBe(true);
    expect(userIdentifiersRepository.items).toHaveLength(1);
    expect(userIdentifiersRepository.items[0].value).toBe('ifood-customer-123');
    expect(userIdentifiersRepository.items[0].companyId?.toString()).toBe(
      'company-id',
    );
  });

  it('should allow same identifier value for different companies', async () => {
    // Arrange - Create identifier for company A
    await sut.execute({
      value: 'customer-123',
      type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
      userId: 'user-id',
      companyId: 'company-a',
    });

    // Act - Create same identifier for company B
    const result = await sut.execute({
      value: 'customer-123',
      type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
      userId: 'user-id',
      companyId: 'company-b',
    });

    // Assert
    expect(result.isRight()).toBe(true);
    expect(userIdentifiersRepository.items).toHaveLength(2);
  });
});
