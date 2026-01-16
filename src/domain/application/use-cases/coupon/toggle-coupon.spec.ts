import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { UserWithoutPermissionError } from '@/core/errors';
import { makeCoupon } from 'test/factories/make-coupon';
import { makeUser } from 'test/factories/make-user';
import { InMemoryCouponsRepository } from 'test/repositories/in-memory-coupons-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { ToggleCouponUseCase } from './toggle-coupon';

let inMemoryCouponsRepository: InMemoryCouponsRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;
let sut: ToggleCouponUseCase;

describe('Toggle Coupon', () => {
  beforeEach(() => {
    inMemoryCouponsRepository = new InMemoryCouponsRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    sut = new ToggleCouponUseCase(
      inMemoryCouponsRepository,
      inMemoryUsersRepository,
    );
  });

  it('should be able to archive an active coupon as admin', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({
      code: 'ACTIVE',
      deletedAt: null,
    });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].props.deletedAt).not.toBeNull();
  });

  it('should be able to archive company coupon as employee', async () => {
    const companyId = new UniqueEntityID('company-123');
    const user = makeUser({ companyId, isEmployee: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({
      code: 'ACTIVE',
      companyId,
      deletedAt: null,
    });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].props.deletedAt).not.toBeNull();
  });

  it('should be able to unarchive an archived coupon', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({
      code: 'ARCHIVED',
      active: false,
      deletedAt: new Date(),
    });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].props.deletedAt).toBeNull();
  });

  it('should update updatedAt when toggling', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({
      code: 'UPDATETEST',
      updatedAt: new Date(Date.now() - 1000),
    });
    await inMemoryCouponsRepository.create(coupon);

    const originalUpdatedAt =
      inMemoryCouponsRepository.items[0].props.updatedAt;

    await new Promise((resolve) => setTimeout(resolve, 10));

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    const newUpdatedAt = inMemoryCouponsRepository.items[0].props.updatedAt;
    expect(newUpdatedAt).not.toBeUndefined();
    if (newUpdatedAt && originalUpdatedAt) {
      expect(newUpdatedAt.getTime()).toBeGreaterThan(
        originalUpdatedAt.getTime(),
      );
    }
  });

  it('should return error if coupon does not exist', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      id: 'non-existent-id',
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
  });

  it('should not be able to toggle coupon without user', async () => {
    const coupon = makeCoupon();
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: 'non-existent-user',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not be able to toggle coupon from different company', async () => {
    const user = makeUser({
      companyId: new UniqueEntityID('company-456'),
      isEmployee: true,
      isAdmin: false,
    });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId: new UniqueEntityID('company-123') });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow employee to toggle global coupon', async () => {
    const user = makeUser({
      companyId: new UniqueEntityID('company-123'),
      isEmployee: true,
      isAdmin: false,
    });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId: null });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow non-employee to toggle coupon', async () => {
    const companyId = new UniqueEntityID('company-123');
    const user = makeUser({
      isEmployee: false,
      isAdmin: false,
    });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });
});
