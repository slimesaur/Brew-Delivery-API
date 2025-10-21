import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { UserWithoutPermissionError } from '@/core/errors';
import { makeCoupon } from 'test/factories/make-coupon';
import { makeUser } from 'test/factories/make-user';
import { InMemoryCouponsRepository } from 'test/repositories/in-memory-coupons-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { CreateCouponUseCase } from './create-coupon';

let inMemoryCouponsRepository: InMemoryCouponsRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;
let sut: CreateCouponUseCase;

describe('Create Coupon', () => {
  beforeEach(() => {
    inMemoryCouponsRepository = new InMemoryCouponsRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    sut = new CreateCouponUseCase(
      inMemoryCouponsRepository,
      inMemoryUsersRepository,
    );
  });

  it('should be able to create a global coupon', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId: null });

    const result = await sut.execute({
      name: coupon.props.name,
      code: coupon.code,
      active: coupon.props.active,
      type: coupon.props.type,
      description: coupon.props.description,
      fixedValue: coupon.props.fixedValue.amount,
      percentageValue: coupon.props.percentageValue,
      isPercentage: coupon.props.isPercentage,
      isFixed: coupon.props.isFixed,
      isSingleUse: coupon.props.isSingleUse,
      limitOfUses: coupon.props.limitOfUses,
      minimumOrderValue: coupon.props.minimumOrderValue.amount,
      minimumOrders: coupon.props.minimumOrders,
      maxDiscount: coupon.props.maxDiscount.amount,
      expiresAt: coupon.props.expiresAt,
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items).toHaveLength(1);
    expect(inMemoryCouponsRepository.items[0].props.companyId).toBeUndefined();
  });

  it('should be able to create a company-specific coupon as employee', async () => {
    const companyId = new UniqueEntityID('company-123');
    const user = makeUser({ companyId, isEmployee: true });
    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      name: 'Company Coupon',
      code: 'COMPANY10',
      active: true,
      type: 'PERCENTAGE',
      description: 'Test',
      fixedValue: 0,
      percentageValue: 10,
      isPercentage: true,
      isFixed: false,
      isSingleUse: false,
      limitOfUses: 100,
      minimumOrderValue: 0,
      minimumOrders: 0,
      maxDiscount: 10000,
      expiresAt: new Date(),
      companyId: 'company-123',
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items).toHaveLength(1);
    expect(inMemoryCouponsRepository.items[0].props.companyId?.toString()).toBe(
      'company-123',
    );
  });

  it('should convert code to uppercase', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      name: 'Test Coupon',
      code: 'lowercase',
      active: true,
      type: 'FIXED',
      description: 'Test',
      fixedValue: 1000,
      percentageValue: 0,
      isPercentage: false,
      isFixed: true,
      isSingleUse: false,
      limitOfUses: 100,
      minimumOrderValue: 0,
      minimumOrders: 0,
      maxDiscount: 1000,
      expiresAt: new Date(),
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].code).toBe('LOWERCASE');
  });

  it('should not be able to create coupon without user', async () => {
    const result = await sut.execute({
      name: 'Test Coupon',
      code: 'TEST',
      active: true,
      type: 'FIXED',
      description: 'Test',
      fixedValue: 1000,
      percentageValue: 0,
      isPercentage: false,
      isFixed: true,
      isSingleUse: false,
      limitOfUses: 100,
      minimumOrderValue: 0,
      minimumOrders: 0,
      maxDiscount: 1000,
      expiresAt: new Date(),
      userId: 'non-existent-user',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not be able to create company coupon without permission', async () => {
    const user = makeUser({
      companyId: new UniqueEntityID('company-456'),
      isAdmin: false,
      isEmployee: true,
    });
    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      name: 'Test Coupon',
      code: 'TEST',
      active: true,
      type: 'FIXED',
      description: 'Test',
      fixedValue: 1000,
      percentageValue: 0,
      isPercentage: false,
      isFixed: true,
      isSingleUse: false,
      limitOfUses: 100,
      minimumOrderValue: 0,
      minimumOrders: 0,
      maxDiscount: 1000,
      expiresAt: new Date(),
      companyId: 'company-123',
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow employee to create global coupon', async () => {
    const user = makeUser({
      companyId: new UniqueEntityID('company-123'),
      isEmployee: true,
      isAdmin: false,
    });
    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      name: 'Global Coupon',
      code: 'GLOBAL',
      active: true,
      type: 'FIXED',
      description: 'Test',
      fixedValue: 1000,
      percentageValue: 0,
      isPercentage: false,
      isFixed: true,
      isSingleUse: false,
      limitOfUses: 100,
      minimumOrderValue: 0,
      minimumOrders: 0,
      maxDiscount: 1000,
      expiresAt: new Date(),
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow non-employee to create coupon', async () => {
    const user = makeUser({
      isEmployee: false,
      isAdmin: false,
    });
    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      name: 'Company Coupon',
      code: 'COMPANY',
      active: true,
      type: 'FIXED',
      description: 'Test',
      fixedValue: 1000,
      percentageValue: 0,
      isPercentage: false,
      isFixed: true,
      isSingleUse: false,
      limitOfUses: 100,
      minimumOrderValue: 0,
      minimumOrders: 0,
      maxDiscount: 1000,
      expiresAt: new Date(),
      companyId: 'company-123',
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });
});
