import { Either, left, right } from '@/core/either';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import {
  Coupon,
  CouponCategory,
  CouponCategoryList,
  CouponProduct,
  CouponProductList,
  CouponUser,
  CouponUserList,
} from '@/domain/enterprise/entities';
import { CouponType } from '@/domain/enterprise/entities/coupon';
import { resolveValue } from '@/utils/resolve-value';
import { Injectable } from '@nestjs/common';

import { CouponsRepository, UsersRepository } from '../../repositories';

interface CreateCouponUseCaseRequest {
  name: string;
  code: string;
  active: boolean;
  type: CouponType;
  description: string;
  fixedValue: number;
  percentageValue: number;
  isPercentage: boolean;
  isFixed: boolean;
  isSingleUse: boolean;
  limitOfUses: number;
  minimumOrderValue: number;
  minimumOrders: number;
  maxDiscount: number;
  expiresAt: Date;
  companyId?: string;
  userIds?: string[];
  categoryIds?: string[];
  productIds?: string[];
  userId: string;
}

type CreateCouponUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    coupon: Coupon;
  }
>;

@Injectable()
export class CreateCouponUseCase {
  constructor(
    private couponsRepository: CouponsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    name,
    code,
    active,
    type,
    description,
    fixedValue,
    percentageValue,
    isPercentage,
    isFixed,
    isSingleUse,
    limitOfUses,
    minimumOrderValue,
    minimumOrders,
    maxDiscount,
    expiresAt,
    companyId,
    userIds,
    categoryIds,
    productIds,
    userId,
  }: CreateCouponUseCaseRequest): Promise<CreateCouponUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new UserWithoutPermissionError());
    }

    if (!user.isEmployee) return left(new UserWithoutPermissionError());

    if (!user.isAdmin && !companyId)
      return left(new UserWithoutPermissionError());

    if (!user.isAdmin && companyId && user.companyId?.toString() !== companyId)
      return left(new UserWithoutPermissionError());

    const coupon = Coupon.create({
      name,
      code: code.toUpperCase(),
      active: active ?? active,
      type,
      description,
      fixedValue: new Amount({ amount: fixedValue, isInteger: true }),
      percentageValue,
      isPercentage,
      isFixed,
      isSingleUse,
      limitOfUses,
      totalOfUsed: 0,
      minimumOrderValue: new Amount({
        amount: minimumOrderValue,
        isInteger: true,
      }),
      minimumOrders,
      maxDiscount: new Amount({ amount: maxDiscount, isInteger: true }),
      expiresAt,
      companyId: resolveValue(
        companyId || undefined,
        undefined,
        (value) => new UniqueEntityID(value),
      ),
      users: new CouponUserList(
        userIds?.map((userId) =>
          CouponUser.create({
            userId: new UniqueEntityID(userId),
            couponId: new UniqueEntityID(), // Will be set by the entity
          }),
        ),
      ),
      categories: new CouponCategoryList(
        categoryIds?.map((categoryId) =>
          CouponCategory.create({
            categoryId: new UniqueEntityID(categoryId),
            couponId: new UniqueEntityID(), // Will be set by the entity
          }),
        ),
      ),
      products: new CouponProductList(
        productIds?.map((productId) =>
          CouponProduct.create({
            productId: new UniqueEntityID(productId),
            couponId: new UniqueEntityID(), // Will be set by the entity
          }),
        ),
      ),
    });

    await this.couponsRepository.create(coupon);

    return right({
      coupon,
    });
  }
}
