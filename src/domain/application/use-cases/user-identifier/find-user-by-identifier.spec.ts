import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { UserIdentifier } from '@/domain/enterprise/entities';
import { makeUser } from 'test/factories/make-user';
import { makeUserIdentifier } from 'test/factories/make-user-identifier';
import { InMemoryUserIdentifiersRepository } from 'test/repositories/in-memory-user-identifiers-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';
import { describe, it, expect, beforeEach } from 'vitest';

import { FindUserByIdentifierUseCase } from './find-user-by-identifier';

let userIdentifiersRepository: InMemoryUserIdentifiersRepository;
let usersRepository: InMemoryUsersRepository;
let sut: FindUserByIdentifierUseCase;

describe('FindUserByIdentifierUseCase', () => {
  beforeEach(() => {
    userIdentifiersRepository = new InMemoryUserIdentifiersRepository();
    usersRepository = new InMemoryUsersRepository();
    sut = new FindUserByIdentifierUseCase(
      userIdentifiersRepository,
      usersRepository,
    );
  });

  it('should find user and identifier successfully', async () => {
    // Arrange
    const userId = new UniqueEntityID('user-id');
    const user = makeUser({}, userId);
    const userIdentifier = makeUserIdentifier({
      value: 'test@example.com',
      type: UserIdentifier.TYPES.EMAIL,
      userId,
      companyId: null,
    });

    usersRepository.items.push(user);
    userIdentifiersRepository.items.push(userIdentifier);

    // Act
    const result = await sut.execute({
      value: 'test@example.com',
      type: UserIdentifier.TYPES.EMAIL,
      companyId: null,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    // Assert
    expect(result.isRight()).toBe(true);
    expect(result.value.user).toEqual(user);
    expect(result.value.userIdentifier).toEqual(userIdentifier);
  });

  it('should return null values when identifier is not found', async () => {
    // Act
    const result = await sut.execute({
      value: 'nonexistent@example.com',
      type: UserIdentifier.TYPES.EMAIL,
      companyId: null,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    // Assert
    expect(result.isRight()).toBe(true);
    expect(result.value.user).toBeNull();
    expect(result.value.userIdentifier).toBeNull();
  });

  it('should handle company-scoped identifiers', async () => {
    // Arrange
    const userId = new UniqueEntityID('user-id');
    const companyId = new UniqueEntityID('company-id');
    const user = makeUser({}, userId);
    const userIdentifier = makeUserIdentifier({
      value: 'ifood-customer-123',
      type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
      userId,
      companyId,
    });

    usersRepository.items.push(user);
    userIdentifiersRepository.items.push(userIdentifier);

    // Act
    const result = await sut.execute({
      value: 'ifood-customer-123',
      type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
      companyId: 'company-id',
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    // Assert
    expect(result.isRight()).toBe(true);
    expect(result.value.user).toEqual(user);
    expect(result.value.userIdentifier).toEqual(userIdentifier);
  });

  it('should return null user when user is not found but identifier exists', async () => {
    // Arrange
    const userId = new UniqueEntityID('user-id');
    const userIdentifier = makeUserIdentifier({
      value: 'test@example.com',
      type: UserIdentifier.TYPES.EMAIL,
      userId,
      companyId: null,
    });

    // Add identifier but no user
    userIdentifiersRepository.items.push(userIdentifier);

    // Act
    const result = await sut.execute({
      value: 'test@example.com',
      type: UserIdentifier.TYPES.EMAIL,
      companyId: null,
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    // Assert
    expect(result.isRight()).toBe(true);
    expect(result.value.user).toBeNull();
    expect(result.value.userIdentifier).toEqual(userIdentifier);
  });

  it('should not find identifier from different company', async () => {
    // Arrange
    const userId = new UniqueEntityID('user-id');
    const companyAId = new UniqueEntityID('company-a');
    const user = makeUser({}, userId);
    const userIdentifier = makeUserIdentifier({
      value: 'customer-123',
      type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
      userId,
      companyId: companyAId,
    });

    usersRepository.items.push(user);
    userIdentifiersRepository.items.push(userIdentifier);

    // Act - Search with different company
    const result = await sut.execute({
      value: 'customer-123',
      type: UserIdentifier.TYPES.IFOOD_CUSTOMER_ID,
      companyId: 'company-b', // Different company
    });

    if (result.isLeft()) {
      expect(result.isRight()).toBe(true);
      return;
    }

    // Assert
    expect(result.isRight()).toBe(true);
    expect(result.value.user).toBeNull();
    expect(result.value.userIdentifier).toBeNull();
  });
});
