import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { UserWithoutPermissionError } from '@/core/errors';
import { makeCoupon } from 'test/factories/make-coupon';
import { makeUser } from 'test/factories/make-user';
import { InMemoryCouponsRepository } from 'test/repositories/in-memory-coupons-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { GetCouponByIdUseCase } from './get-coupon-by-id';

let inMemoryCouponsRepository: InMemoryCouponsRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;
let sut: GetCouponByIdUseCase;

describe('Get Coupon By Id', () => {
  beforeEach(() => {
    inMemoryCouponsRepository = new InMemoryCouponsRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    sut = new GetCouponByIdUseCase(
      inMemoryCouponsRepository,
      inMemoryUsersRepository,
    );
  });

  it('should be able to get coupon by id with relations as admin', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({
      code: 'DETAILED',
      name: 'Detailed Coupon',
    });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.coupon.code).toBe('DETAILED');
      expect(result.value.coupon.name).toBe('Detailed Coupon');
      expect(result.value.coupon).toHaveProperty('users');
      expect(result.value.coupon).toHaveProperty('categories');
      expect(result.value.coupon).toHaveProperty('products');
    }
  });

  it('should be able to get global coupon as admin', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({
      code: 'GLOBAL',
      companyId: null,
    });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.coupon.companyId).toBeFalsy();
    }
  });

  it('should be able to get company-specific coupon as employee', async () => {
    const companyId = new UniqueEntityID('company-123');
    const user = makeUser({ companyId, isEmployee: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({
      code: 'COMPANY',
      companyId,
    });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.coupon.companyId?.toString()).toBe('company-123');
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

  it('should not be able to get coupon without user', async () => {
    const coupon = makeCoupon();
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      userId: 'non-existent-user',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not be able to get coupon from different company', async () => {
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

  it('should not allow employee to get global coupon', async () => {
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

  it('should not allow non-employee to get coupon', async () => {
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
