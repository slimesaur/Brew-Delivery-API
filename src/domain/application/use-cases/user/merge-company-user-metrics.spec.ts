import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { makeCompanyUserMetrics } from 'test/factories/make-company-user-metrics';
import { InMemoryCompanyUserMetricsRepository } from 'test/repositories/in-memory-company-user-metrics-repository';

import { MergeCompanyUserMetricsUseCase } from './merge-company-user-metrics';

let inMemoryCompanyUserMetricsRepository: InMemoryCompanyUserMetricsRepository;
let sut: MergeCompanyUserMetricsUseCase;

describe('Merge Company User Metrics Use Case', () => {
  beforeEach(async () => {
    inMemoryCompanyUserMetricsRepository =
      new InMemoryCompanyUserMetricsRepository();

    sut = new MergeCompanyUserMetricsUseCase(
      inMemoryCompanyUserMetricsRepository,
    );
  });

  it('should be able to merge metrics when both users have metrics for the same company', async () => {
    const companyId = new UniqueEntityID('company-1');
    const oldUserId = new UniqueEntityID('old-user');
    const newUserId = new UniqueEntityID('new-user');

    // Create metrics for old user
    const oldMetrics = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId,
      totalOrders: 5,
      totalPurchases: new Amount({ amount: 100.00 }), // R$ 100.00
      averageTicket: new Amount({ amount: 20.00 }), // R$ 20.00
      lastPurchaseDate: new Date('2024-01-15'),
    });

    // Create metrics for new user
    const newMetrics = makeCompanyUserMetrics({
      userId: newUserId,
      companyId,
      totalOrders: 3,
      totalPurchases: new Amount({ amount: 60.00 }), // R$ 60.00
      averageTicket: new Amount({ amount: 20.00 }), // R$ 20.00
      lastPurchaseDate: new Date('2024-01-10'),
    });

    await inMemoryCompanyUserMetricsRepository.create(oldMetrics);
    await inMemoryCompanyUserMetricsRepository.create(newMetrics);

    const result = await sut.execute({
      oldUserId: oldUserId.toString(),
      newUserId: newUserId.toString(),
    });

    expect(result.isRight()).toBe(true);

    // Should have only one metrics record (for new user)
    const remainingMetrics =
      await inMemoryCompanyUserMetricsRepository.findManyByUser(
        newUserId.toString(),
      );
    expect(remainingMetrics).toHaveLength(1);

    // Check merged values
    const mergedMetrics = remainingMetrics[0];
    expect(mergedMetrics.totalOrders).toBe(8); // 5 + 3
    expect(mergedMetrics.totalPurchases.float).toBe(160); // R$ 100 + R$ 60 = R$ 160
    expect(mergedMetrics.averageTicket.float).toBe(20); // R$ 160 / 8 = R$ 20
    expect(mergedMetrics.lastPurchaseDate).toEqual(new Date('2024-01-15')); // Latest date

    // Old user should have no metrics
    const oldUserMetrics =
      await inMemoryCompanyUserMetricsRepository.findManyByUser(
        oldUserId.toString(),
      );
    expect(oldUserMetrics).toHaveLength(0);
  });

  it('should be able to transfer metrics when new user has no metrics for the company', async () => {
    const companyId = new UniqueEntityID('company-1');
    const oldUserId = new UniqueEntityID('old-user');
    const newUserId = new UniqueEntityID('new-user');

    // Create metrics only for old user
    const oldMetrics = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId,
      totalOrders: 5,
      totalPurchases: new Amount({ amount: 100.00 }),
      averageTicket: new Amount({ amount: 20.00 }),
      lastPurchaseDate: new Date('2024-01-15'),
    });

    await inMemoryCompanyUserMetricsRepository.create(oldMetrics);

    const result = await sut.execute({
      oldUserId: oldUserId.toString(),
      newUserId: newUserId.toString(),
    });

    expect(result.isRight()).toBe(true);

    // New user should have the transferred metrics
    const newUserMetrics =
      await inMemoryCompanyUserMetricsRepository.findManyByUser(
        newUserId.toString(),
      );
    expect(newUserMetrics).toHaveLength(1);

    const transferredMetrics = newUserMetrics[0];
    expect(transferredMetrics.userId.toString()).toBe(newUserId.toString());
    expect(transferredMetrics.totalOrders).toBe(5);
    expect(transferredMetrics.totalPurchases.float).toBe(100);
    expect(transferredMetrics.averageTicket.float).toBe(20);
    expect(transferredMetrics.lastPurchaseDate).toEqual(new Date('2024-01-15'));

    // Old user should have no metrics
    const oldUserMetrics =
      await inMemoryCompanyUserMetricsRepository.findManyByUser(
        oldUserId.toString(),
      );
    expect(oldUserMetrics).toHaveLength(0);
  });

  it('should be able to handle multiple companies correctly', async () => {
    const company1Id = new UniqueEntityID('company-1');
    const company2Id = new UniqueEntityID('company-2');
    const company3Id = new UniqueEntityID('company-3');
    const oldUserId = new UniqueEntityID('old-user');
    const newUserId = new UniqueEntityID('new-user');

    // Old user has metrics for all three companies
    const oldMetrics1 = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId: company1Id,
      totalOrders: 5,
      totalPurchases: new Amount({ amount: 100.00 }),
    });

    const oldMetrics2 = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId: company2Id,
      totalOrders: 3,
      totalPurchases: new Amount({ amount: 60.00 }),
    });

    const oldMetrics3 = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId: company3Id,
      totalOrders: 2,
      totalPurchases: new Amount({ amount: 40.00 }),
    });

    // New user has metrics only for company1
    const newMetrics1 = makeCompanyUserMetrics({
      userId: newUserId,
      companyId: company1Id,
      totalOrders: 2,
      totalPurchases: new Amount({ amount: 40.00 }),
    });

    await inMemoryCompanyUserMetricsRepository.create(oldMetrics1);
    await inMemoryCompanyUserMetricsRepository.create(oldMetrics2);
    await inMemoryCompanyUserMetricsRepository.create(oldMetrics3);
    await inMemoryCompanyUserMetricsRepository.create(newMetrics1);

    const result = await sut.execute({
      oldUserId: oldUserId.toString(),
      newUserId: newUserId.toString(),
    });

    expect(result.isRight()).toBe(true);

    // New user should have metrics for all three companies
    const newUserMetrics =
      await inMemoryCompanyUserMetricsRepository.findManyByUser(
        newUserId.toString(),
      );
    expect(newUserMetrics).toHaveLength(3);

    // Company 1: Should be merged (2 + 5 = 7 orders, R$ 40 + R$ 100 = R$ 140)
    const company1Metrics =
      await inMemoryCompanyUserMetricsRepository.findByUserAndCompany(
        newUserId.toString(),
        company1Id.toString(),
      );
    expect(company1Metrics?.totalOrders).toBe(7);
    expect(company1Metrics?.totalPurchases.float).toBe(140);

    // Company 2: Should be transferred (3 orders, R$ 60)
    const company2Metrics =
      await inMemoryCompanyUserMetricsRepository.findByUserAndCompany(
        newUserId.toString(),
        company2Id.toString(),
      );
    expect(company2Metrics?.totalOrders).toBe(3);
    expect(company2Metrics?.totalPurchases.float).toBe(60);

    // Company 3: Should be transferred (2 orders, R$ 40)
    const company3Metrics =
      await inMemoryCompanyUserMetricsRepository.findByUserAndCompany(
        newUserId.toString(),
        company3Id.toString(),
      );
    expect(company3Metrics?.totalOrders).toBe(2);
    expect(company3Metrics?.totalPurchases.float).toBe(40);

    // Old user should have no metrics
    const oldUserMetrics =
      await inMemoryCompanyUserMetricsRepository.findManyByUser(
        oldUserId.toString(),
      );
    expect(oldUserMetrics).toHaveLength(0);
  });

  it('should handle correct average ticket calculation when merging', async () => {
    const companyId = new UniqueEntityID('company-1');
    const oldUserId = new UniqueEntityID('old-user');
    const newUserId = new UniqueEntityID('new-user');

    // Old user: 4 orders, R$ 200 total (R$ 50 average)
    const oldMetrics = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId,
      totalOrders: 4,
      totalPurchases: new Amount({ amount: 200.00 }),
      averageTicket: new Amount({ amount: 50.00 }),
    });

    // New user: 6 orders, R$ 300 total (R$ 50 average)
    const newMetrics = makeCompanyUserMetrics({
      userId: newUserId,
      companyId,
      totalOrders: 6,
      totalPurchases: new Amount({ amount: 300.00 }),
      averageTicket: new Amount({ amount: 50.00 }),
    });

    await inMemoryCompanyUserMetricsRepository.create(oldMetrics);
    await inMemoryCompanyUserMetricsRepository.create(newMetrics);

    const result = await sut.execute({
      oldUserId: oldUserId.toString(),
      newUserId: newUserId.toString(),
    });

    expect(result.isRight()).toBe(true);

    const mergedMetrics =
      await inMemoryCompanyUserMetricsRepository.findByUserAndCompany(
        newUserId.toString(),
        companyId.toString(),
      );

    // Total: 10 orders, R$ 500 total
    expect(mergedMetrics?.totalOrders).toBe(10);
    expect(mergedMetrics?.totalPurchases.float).toBe(500);
    // Average should be R$ 500 / 10 = R$ 50 (not the average of the averages)
    expect(mergedMetrics?.averageTicket.float).toBe(50);
  });

  it('should handle latest purchase date correctly', async () => {
    const companyId = new UniqueEntityID('company-1');
    const oldUserId = new UniqueEntityID('old-user');
    const newUserId = new UniqueEntityID('new-user');

    const olderDate = new Date('2024-01-10');
    const newerDate = new Date('2024-01-20');

    // Old user has newer date
    const oldMetrics = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId,
      totalOrders: 2,
      totalPurchases: new Amount({ amount: 40.00 }),
      lastPurchaseDate: newerDate,
    });

    // New user has older date
    const newMetrics = makeCompanyUserMetrics({
      userId: newUserId,
      companyId,
      totalOrders: 3,
      totalPurchases: new Amount({ amount: 60.00 }),
      lastPurchaseDate: olderDate,
    });

    await inMemoryCompanyUserMetricsRepository.create(oldMetrics);
    await inMemoryCompanyUserMetricsRepository.create(newMetrics);

    const result = await sut.execute({
      oldUserId: oldUserId.toString(),
      newUserId: newUserId.toString(),
    });

    expect(result.isRight()).toBe(true);

    const mergedMetrics =
      await inMemoryCompanyUserMetricsRepository.findByUserAndCompany(
        newUserId.toString(),
        companyId.toString(),
      );

    // Should keep the newer date
    expect(mergedMetrics?.lastPurchaseDate).toEqual(newerDate);
  });

  it('should handle null purchase dates correctly', async () => {
    const companyId = new UniqueEntityID('company-1');
    const oldUserId = new UniqueEntityID('old-user');
    const newUserId = new UniqueEntityID('new-user');

    const validDate = new Date('2024-01-15');

    // Old user has null date
    const oldMetrics = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId,
      totalOrders: 2,
      totalPurchases: new Amount({ amount: 40.00 }),
      lastPurchaseDate: null,
    });

    // New user has valid date
    const newMetrics = makeCompanyUserMetrics({
      userId: newUserId,
      companyId,
      totalOrders: 3,
      totalPurchases: new Amount({ amount: 60.00 }),
      lastPurchaseDate: validDate,
    });

    await inMemoryCompanyUserMetricsRepository.create(oldMetrics);
    await inMemoryCompanyUserMetricsRepository.create(newMetrics);

    const result = await sut.execute({
      oldUserId: oldUserId.toString(),
      newUserId: newUserId.toString(),
    });

    expect(result.isRight()).toBe(true);

    const mergedMetrics =
      await inMemoryCompanyUserMetricsRepository.findByUserAndCompany(
        newUserId.toString(),
        companyId.toString(),
      );

    // Should keep the valid date
    expect(mergedMetrics?.lastPurchaseDate).toEqual(validDate);
  });

  it('should handle when old user has no metrics', async () => {
    const oldUserId = new UniqueEntityID('old-user');
    const newUserId = new UniqueEntityID('new-user');

    const result = await sut.execute({
      oldUserId: oldUserId.toString(),
      newUserId: newUserId.toString(),
    });

    expect(result.isRight()).toBe(true);

    // Should complete without errors
    const oldUserMetrics =
      await inMemoryCompanyUserMetricsRepository.findManyByUser(
        oldUserId.toString(),
      );
    expect(oldUserMetrics).toHaveLength(0);

    const newUserMetrics =
      await inMemoryCompanyUserMetricsRepository.findManyByUser(
        newUserId.toString(),
      );
    expect(newUserMetrics).toHaveLength(0);
  });

  it('should calculate average ticket as zero when total orders is zero', async () => {
    const companyId = new UniqueEntityID('company-1');
    const oldUserId = new UniqueEntityID('old-user');
    const newUserId = new UniqueEntityID('new-user');

    // Create metrics with zero orders (edge case)
    const oldMetrics = makeCompanyUserMetrics({
      userId: oldUserId,
      companyId,
      totalOrders: 0,
      totalPurchases: new Amount({ amount: 0.00 }),
      averageTicket: new Amount({ amount: 0.00 }),
    });

    const newMetrics = makeCompanyUserMetrics({
      userId: newUserId,
      companyId,
      totalOrders: 0,
      totalPurchases: new Amount({ amount: 0.00 }),
      averageTicket: new Amount({ amount: 0.00 }),
    });

    await inMemoryCompanyUserMetricsRepository.create(oldMetrics);
    await inMemoryCompanyUserMetricsRepository.create(newMetrics);

    const result = await sut.execute({
      oldUserId: oldUserId.toString(),
      newUserId: newUserId.toString(),
    });

    expect(result.isRight()).toBe(true);

    const mergedMetrics =
      await inMemoryCompanyUserMetricsRepository.findByUserAndCompany(
        newUserId.toString(),
        companyId.toString(),
      );

    expect(mergedMetrics?.totalOrders).toBe(0);
    expect(mergedMetrics?.totalPurchases.float).toBe(0);
    expect(mergedMetrics?.averageTicket.float).toBe(0);
  });
});