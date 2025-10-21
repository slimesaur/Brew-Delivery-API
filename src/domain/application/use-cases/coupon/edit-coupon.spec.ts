import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { UserWithoutPermissionError } from '@/core/errors';
import { makeCoupon } from 'test/factories/make-coupon';
import { makeUser } from 'test/factories/make-user';
import { InMemoryCouponsRepository } from 'test/repositories/in-memory-coupons-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { EditCouponUseCase } from './edit-coupon';

let inMemoryCouponsRepository: InMemoryCouponsRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;
let sut: EditCouponUseCase;

describe('Edit Coupon', () => {
  beforeEach(() => {
    inMemoryCouponsRepository = new InMemoryCouponsRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    sut = new EditCouponUseCase(
      inMemoryCouponsRepository,
      inMemoryUsersRepository,
    );
  });

  it('should be able to edit a coupon as admin', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ name: 'Original Name' });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      name: 'Updated Name',
      percentageValue: 20,
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].props.name).toBe('Updated Name');
    expect(inMemoryCouponsRepository.items[0].props.percentageValue).toBe(20);
  });

  it('should be able to edit company coupon as employee', async () => {
    const companyId = new UniqueEntityID('company-123');
    const user = makeUser({ companyId, isEmployee: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId, name: 'Original' });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      name: 'Updated',
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].props.name).toBe('Updated');
  });

  it('should transform global coupon to company-specific as admin', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId: null });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      companyId: 'company-123',
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].props.companyId?.toString()).toBe(
      'company-123',
    );
  });

  it('should transform company-specific coupon to global as admin', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId: new UniqueEntityID('company-123') });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      companyId: null,
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].props.companyId).toBeNull();
  });

  it('should convert code to uppercase when editing', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ code: 'ORIGINAL' });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      code: 'updated',
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    expect(inMemoryCouponsRepository.items[0].code).toBe('UPDATED');
  });

  it('should return error if coupon does not exist', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      id: 'non-existent-id',
      name: 'Updated',
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
  });

  it('should not be able to edit coupon without user', async () => {
    const coupon = makeCoupon();
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      name: 'Updated',
      userId: 'non-existent-user',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not be able to edit coupon from different company', async () => {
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
      name: 'Updated',
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow employee to edit global coupon', async () => {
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
      name: 'Updated',
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow employee to change coupon to global', async () => {
    const companyId = new UniqueEntityID('company-123');
    const user = makeUser({ companyId, isEmployee: true, isAdmin: false });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      companyId: null,
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow employee to change company without permission', async () => {
    const companyId = new UniqueEntityID('company-123');
    const user = makeUser({ companyId, isEmployee: true, isAdmin: false });
    await inMemoryUsersRepository.create(user);

    const coupon = makeCoupon({ companyId });
    await inMemoryCouponsRepository.create(coupon);

    const result = await sut.execute({
      id: coupon.id.toString(),
      companyId: 'company-456',
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow non-employee to edit coupon', async () => {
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
      name: 'Updated',
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });
});
