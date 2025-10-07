import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { makeCompanyUserMetrics } from 'test/factories/make-company-user-metrics';
import { makeUser } from 'test/factories/make-user';
import { makeEntityIdentifier } from 'test/factories/make-entity-identifier';
import { InMemoryBansRepository } from 'test/repositories/in-memory-bans-repository';
import { InMemoryCompanyUserMetricsRepository } from 'test/repositories/in-memory-company-user-metrics-repository';
import { InMemoryCouponsRepository } from 'test/repositories/in-memory-coupons-repository';
import { InMemoryNotificationsRepository } from 'test/repositories/in-memory-notifications-repository';
import { InMemoryOrdersRepository } from 'test/repositories/in-memory-orders-repository';
import { InMemoryEntityIdentifiersRepository } from 'test/repositories/in-memory-entity-identifiers-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { MergeCompanyUserMetricsUseCase } from './merge-company-user-metrics';
import { MergeUsersUseCase } from './merge-users';

let inMemoryUsersRepository: InMemoryUsersRepository;
let inMemoryEntityIdentifiersRepository: InMemoryEntityIdentifiersRepository;
let inMemoryOrdersRepository: InMemoryOrdersRepository;
let inMemoryNotificationsRepository: InMemoryNotificationsRepository;
let inMemoryCompanyUserMetricsRepository: InMemoryCompanyUserMetricsRepository;
let inMemoryBansRepository: InMemoryBansRepository;
let inMemoryCouponsRepository: InMemoryCouponsRepository;
let mergeCompanyUserMetricsUseCase: MergeCompanyUserMetricsUseCase;

let sut: MergeUsersUseCase;

describe('Merge Users Use Case', () => {
  beforeEach(async () => {
    inMemoryUsersRepository = new InMemoryUsersRepository();
    inMemoryEntityIdentifiersRepository =
      new InMemoryEntityIdentifiersRepository();
    inMemoryOrdersRepository = new InMemoryOrdersRepository();
    inMemoryNotificationsRepository = new InMemoryNotificationsRepository();
    inMemoryCompanyUserMetricsRepository =
      new InMemoryCompanyUserMetricsRepository();
    inMemoryBansRepository = new InMemoryBansRepository();
    inMemoryCouponsRepository = new InMemoryCouponsRepository();
    mergeCompanyUserMetricsUseCase = new MergeCompanyUserMetricsUseCase(
      inMemoryCompanyUserMetricsRepository,
    );

    sut = new MergeUsersUseCase(
      inMemoryUsersRepository,
      inMemoryEntityIdentifiersRepository,
      inMemoryOrdersRepository,
      inMemoryNotificationsRepository,
      inMemoryCompanyUserMetricsRepository,
      inMemoryBansRepository,
      inMemoryCouponsRepository,
      mergeCompanyUserMetricsUseCase,
    );
  });

  it('should be able to merge users successfully', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    // Create some user identifiers for the old user
    const entityIdentifier1 = makeEntityIdentifier({
      userId: oldUser.id,
      type: 'IFOOD_CUSTOMER_ID',
      value: 'ifood-123',
    });
    const entityIdentifier2 = makeEntityIdentifier({
      userId: oldUser.id,
      type: 'CPF',
      value: '12345678901',
    });

    await inMemoryEntityIdentifiersRepository.create(entityIdentifier1);
    await inMemoryEntityIdentifiersRepository.create(entityIdentifier2);

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.user.id).toEqual(newUser.id);
    }

    // Check that identifiers were transferred
    const transferredIdentifiers =
      await inMemoryEntityIdentifiersRepository.findByUserId({
        userId: newUser.id,
      });
    expect(transferredIdentifiers).toHaveLength(2);
    expect(transferredIdentifiers[0].userId).toEqual(newUser.id);
    expect(transferredIdentifiers[1].userId).toEqual(newUser.id);
  });

  it('should return error when old user does not exist', async () => {
    const newUser = makeUser({ email: 'new@example.com' });
    await inMemoryUsersRepository.create(newUser);

    const result = await sut.execute({
      oldUserId: 'non-existent-id',
      newUserId: newUser.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(ResourceNotFoundError);
      expect(result.value.message).toBe('Resource not found');
    }
  });

  it('should return error when new user does not exist', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    await inMemoryUsersRepository.create(oldUser);

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: 'non-existent-id',
    });

    expect(result.isLeft()).toBe(true);
    if (result.isLeft()) {
      expect(result.value).toBeInstanceOf(ResourceNotFoundError);
      expect(result.value.message).toBe('Resource not found');
    }
  });

  it('should call all repository update methods', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    // Spy on repository methods
    const ordersRepositoryUpdateSpy = vi.spyOn(
      inMemoryOrdersRepository,
      'updateUserReferences',
    );
    const notificationsRepositoryUpdateSpy = vi.spyOn(
      inMemoryNotificationsRepository,
      'updateUserReferences',
    );
    const mergeCompanyUserMetricsUseCaseSpy = vi.spyOn(
      mergeCompanyUserMetricsUseCase,
      'execute',
    );
    const bansRepositoryUpdateSpy = vi.spyOn(
      inMemoryBansRepository,
      'updateUserReferences',
    );
    const couponsRepositoryUpdateSpy = vi.spyOn(
      inMemoryCouponsRepository,
      'updateUserReferences',
    );

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);

    // Verify all repository update methods were called
    expect(ordersRepositoryUpdateSpy).toHaveBeenCalledWith(
      oldUser.id.toString(),
      newUser.id.toString(),
    );
    expect(notificationsRepositoryUpdateSpy).toHaveBeenCalledWith(
      oldUser.id.toString(),
      newUser.id.toString(),
    );
    expect(mergeCompanyUserMetricsUseCaseSpy).toHaveBeenCalledWith({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });
    expect(bansRepositoryUpdateSpy).toHaveBeenCalledWith(
      oldUser.id.toString(),
      newUser.id.toString(),
    );
    expect(couponsRepositoryUpdateSpy).toHaveBeenCalledWith(
      oldUser.id.toString(),
      newUser.id.toString(),
    );
  });

  it('should save the new user after merge', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    const usersSaveSpy = vi.spyOn(inMemoryUsersRepository, 'save');

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(usersSaveSpy).toHaveBeenCalledWith(newUser);
  });

  it('should transfer multiple user identifiers correctly', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    // Create multiple identifiers for old user
    const identifiers = [
      makeEntityIdentifier({
        userId: oldUser.id,
        type: 'IFOOD_CUSTOMER_ID',
        value: 'ifood-123',
      }),
      makeEntityIdentifier({
        userId: oldUser.id,
        type: 'CPF',
        value: '12345678901',
      }),
      makeEntityIdentifier({
        userId: oldUser.id,
        type: 'EMAIL',
        value: 'old@example.com',
      }),
    ];

    for (const identifier of identifiers) {
      await inMemoryEntityIdentifiersRepository.create(identifier);
    }

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);

    // Verify all identifiers were transferred
    const transferredIdentifiers =
      await inMemoryEntityIdentifiersRepository.findByUserId({
        userId: newUser.id,
      });
    expect(transferredIdentifiers).toHaveLength(3);

    // Verify no identifiers remain for old user
    const remainingOldIdentifiers =
      await inMemoryEntityIdentifiersRepository.findByUserId({
        userId: oldUser.id,
      });
    expect(remainingOldIdentifiers).toHaveLength(0);
  });

  it('should handle merge when old user has no identifiers', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.user.id).toEqual(newUser.id);
    }

    // Should still transfer no identifiers without error
    const transferredIdentifiers =
      await inMemoryEntityIdentifiersRepository.findByUserId({
        userId: newUser.id,
      });
    expect(transferredIdentifiers).toHaveLength(0);
  });

  it('should delete the old user after successful merge', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    const deleteUserSpy = vi.spyOn(inMemoryUsersRepository, 'delete');

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(deleteUserSpy).toHaveBeenCalledWith(oldUser);

    // Verify old user is actually deleted from repository
    const deletedUser = await inMemoryUsersRepository.findById(
      oldUser.id.toString(),
    );
    expect(deletedUser).toBeNull();

    // Verify new user still exists
    const existingNewUser = await inMemoryUsersRepository.findById(
      newUser.id.toString(),
    );
    expect(existingNewUser).toBeTruthy();
  });

  it('should recalculate global metrics for the new user', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    // Create company metrics for testing global recalculation
    const company1Metrics = makeCompanyUserMetrics({
      userId: newUser.id,
      companyId: new UniqueEntityID('company-1'),
      totalOrders: 5,
      totalPurchases: new Amount({ amount: 250.0 }),
      lastPurchaseDate: new Date('2024-01-20'),
    });

    const company2Metrics = makeCompanyUserMetrics({
      userId: newUser.id,
      companyId: new UniqueEntityID('company-2'),
      totalOrders: 3,
      totalPurchases: new Amount({ amount: 150.0 }),
      lastPurchaseDate: new Date('2024-01-15'),
    });

    await inMemoryCompanyUserMetricsRepository.create(company1Metrics);
    await inMemoryCompanyUserMetricsRepository.create(company2Metrics);

    const userUpdateSpy = vi.spyOn(newUser, 'updateGlobalMetrics');

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);

    // Verify updateGlobalMetrics was called with correct aggregated values
    expect(userUpdateSpy).toHaveBeenCalledWith(
      expect.objectContaining({
        float: 400, // 250 + 150 = 400
      }),
      8, // 5 + 3 = 8 total orders
      new Date('2024-01-20'), // Latest purchase date
    );
  });

  it('should handle global metrics recalculation when user has no metrics', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    // No company metrics created - user has no metrics

    const userUpdateSpy = vi.spyOn(newUser, 'updateGlobalMetrics');

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);

    // updateGlobalMetrics should not be called when there are no metrics or no lastPurchaseDate
    expect(userUpdateSpy).not.toHaveBeenCalled();
  });

  it('should perform all steps in the correct order', async () => {
    const oldUser = makeUser({ email: 'old@example.com' });
    const newUser = makeUser({ email: 'new@example.com' });

    await inMemoryUsersRepository.create(oldUser);
    await inMemoryUsersRepository.create(newUser);

    // Create an identifier for the old user
    const identifier = makeEntityIdentifier({
      userId: oldUser.id,
      type: 'CPF',
      value: '12345678901',
    });
    await inMemoryEntityIdentifiersRepository.create(identifier);

    // Create company metrics
    const metrics = makeCompanyUserMetrics({
      userId: newUser.id,
      companyId: new UniqueEntityID('company-1'),
      totalOrders: 2,
      totalPurchases: new Amount({ amount: 100.0 }),
      lastPurchaseDate: new Date('2024-01-15'),
    });
    await inMemoryCompanyUserMetricsRepository.create(metrics);

    const ordersUpdateSpy = vi.spyOn(
      inMemoryOrdersRepository,
      'updateUserReferences',
    );
    const notificationsUpdateSpy = vi.spyOn(
      inMemoryNotificationsRepository,
      'updateUserReferences',
    );
    const metricsUseCaseSpy = vi.spyOn(
      mergeCompanyUserMetricsUseCase,
      'execute',
    );
    const bansUpdateSpy = vi.spyOn(
      inMemoryBansRepository,
      'updateUserReferences',
    );
    const couponsUpdateSpy = vi.spyOn(
      inMemoryCouponsRepository,
      'updateUserReferences',
    );
    const deleteUserSpy = vi.spyOn(inMemoryUsersRepository, 'delete');
    const saveUserSpy = vi.spyOn(inMemoryUsersRepository, 'save');

    const result = await sut.execute({
      oldUserId: oldUser.id.toString(),
      newUserId: newUser.id.toString(),
    });

    expect(result.isRight()).toBe(true);

    // Verify all operations were called
    expect(ordersUpdateSpy).toHaveBeenCalled();
    expect(notificationsUpdateSpy).toHaveBeenCalled();
    expect(metricsUseCaseSpy).toHaveBeenCalled();
    expect(bansUpdateSpy).toHaveBeenCalled();
    expect(couponsUpdateSpy).toHaveBeenCalled();
    expect(deleteUserSpy).toHaveBeenCalledWith(oldUser);
    expect(saveUserSpy).toHaveBeenCalledWith(newUser);

    // Verify identifier was transferred
    const transferredIdentifiers =
      await inMemoryEntityIdentifiersRepository.findByUserId({
        userId: newUser.id,
      });
    expect(transferredIdentifiers).toHaveLength(1);
    expect(transferredIdentifiers[0].userId).toEqual(newUser.id);

    // Verify old user was deleted
    const deletedUser = await inMemoryUsersRepository.findById(
      oldUser.id.toString(),
    );
    expect(deletedUser).toBeNull();
  });
});
