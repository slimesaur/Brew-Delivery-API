import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { UserWithoutPermissionError } from '@/core/errors';
import { makeCoupon } from 'test/factories/make-coupon';
import { makeUser } from 'test/factories/make-user';
import { InMemoryCouponsRepository } from 'test/repositories/in-memory-coupons-repository';
import { InMemoryUsersRepository } from 'test/repositories/in-memory-users-repository';

import { GetCouponsUseCase } from './get-coupons';

let inMemoryCouponsRepository: InMemoryCouponsRepository;
let inMemoryUsersRepository: InMemoryUsersRepository;
let sut: GetCouponsUseCase;

describe('Get Coupons', () => {
  beforeEach(() => {
    inMemoryCouponsRepository = new InMemoryCouponsRepository();
    inMemoryUsersRepository = new InMemoryUsersRepository();
    sut = new GetCouponsUseCase(
      inMemoryCouponsRepository,
      inMemoryUsersRepository,
    );
  });

  it('should be able to get coupons with pagination as admin', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    await inMemoryCouponsRepository.create(makeCoupon({ code: 'COUPON1' }));
    await inMemoryCouponsRepository.create(makeCoupon({ code: 'COUPON2' }));
    await inMemoryCouponsRepository.create(makeCoupon({ code: 'COUPON3' }));

    const result = await sut.execute({
      page: 1,
      limit: 2,
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(2);
      expect(result.value.total).toBe(3);
      expect(result.value.page).toBe(1);
      expect(result.value.limit).toBe(2);
    }
  });

  it('should return all coupons for admin including globals', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const company1Id = new UniqueEntityID('company-1');
    const company2Id = new UniqueEntityID('company-2');

    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'COMP1', companyId: company1Id }),
    );
    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'COMP2', companyId: company2Id }),
    );
    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'GLOBAL', companyId: null }),
    );

    const result = await sut.execute({
      page: 1,
      limit: 10,
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(3);
      expect(result.value.data.some((c) => c.code === 'COMP1')).toBe(true);
      expect(result.value.data.some((c) => c.code === 'COMP2')).toBe(true);
      expect(result.value.data.some((c) => c.code === 'GLOBAL')).toBe(true);
    }
  });

  it('should filter coupons by user company for employee', async () => {
    const company1Id = new UniqueEntityID('company-1');
    const user = makeUser({
      companyId: company1Id,
      isEmployee: true,
      isAdmin: false,
    });
    await inMemoryUsersRepository.create(user);

    const company2Id = new UniqueEntityID('company-2');

    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'COMP1', companyId: company1Id }),
    );
    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'COMP2', companyId: company2Id }),
    );
    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'GLOBAL', companyId: null }),
    );

    const result = await sut.execute({
      page: 1,
      limit: 10,
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(2);
      expect(result.value.data.some((c) => c.code === 'COMP1')).toBe(true);
      expect(result.value.data.some((c) => c.code === 'COMP2')).toBe(false);
      expect(result.value.data.some((c) => c.code === 'GLOBAL')).toBe(true);
    }
  });

  it('should filter coupons by companyId for admin (company + globals)', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    const company1Id = new UniqueEntityID('company-1');
    const company2Id = new UniqueEntityID('company-2');

    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'COMP1', companyId: company1Id }),
    );
    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'COMP2', companyId: company2Id }),
    );
    await inMemoryCouponsRepository.create(
      makeCoupon({ code: 'GLOBAL', companyId: null }),
    );

    const result = await sut.execute({
      page: 1,
      limit: 10,
      filter: {
        companyId: 'company-1',
      },
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      // Should return company-1 coupon + global coupon
      expect(result.value.data).toHaveLength(2);
      expect(result.value.data.some((c) => c.code === 'COMP1')).toBe(true);
      expect(result.value.data.some((c) => c.code === 'GLOBAL')).toBe(true);
      expect(result.value.data.some((c) => c.code === 'COMP2')).toBe(false);
    }
  });

  it('should filter coupons by name', async () => {
    const user = makeUser({ isAdmin: true });
    await inMemoryUsersRepository.create(user);

    await inMemoryCouponsRepository.create(
      makeCoupon({ name: 'Special Discount', code: 'SPECIAL' }),
    );
    await inMemoryCouponsRepository.create(
      makeCoupon({ name: 'Regular Coupon', code: 'REGULAR' }),
    );

    const result = await sut.execute({
      page: 1,
      limit: 10,
      filter: {
        name: 'Special',
      },
      userId: user.id.toString(),
    });

    expect(result.isRight()).toBe(true);
    if (result.isRight()) {
      expect(result.value.data).toHaveLength(1);
      expect(result.value.data[0].name).toBe('Special Discount');
    }
  });

  it('should not be able to get coupons without user', async () => {
    const result = await sut.execute({
      page: 1,
      limit: 10,
      userId: 'non-existent-user',
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });

  it('should not allow non-employee to get coupons', async () => {
    const user = makeUser({
      isEmployee: false,
      isAdmin: false,
    });
    await inMemoryUsersRepository.create(user);

    const result = await sut.execute({
      page: 1,
      limit: 10,
      userId: user.id.toString(),
    });

    expect(result.isLeft()).toBe(true);
    expect(result.value).toBeInstanceOf(UserWithoutPermissionError);
  });
});
