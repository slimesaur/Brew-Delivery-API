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

interface EditCouponUseCaseRequest {
  id: string;
  name?: string;
  code?: string;
  active?: boolean;
  type?: CouponType;
  description?: string;
  fixedValue?: number;
  percentageValue?: number;
  isPercentage?: boolean;
  isFixed?: boolean;
  isSingleUse?: boolean;
  limitOfUses?: number;
  minimumOrderValue?: number;
  minimumOrders?: number;
  maxDiscount?: number;
  expiresAt?: Date;
  companyId?: string | null;
  userIds?: string[];
  categoryIds?: string[];
  productIds?: string[];
  userId: string;
}

type EditCouponUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    coupon: Coupon;
  }
>;

@Injectable()
export class EditCouponUseCase {
  constructor(
    private couponsRepository: CouponsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    id,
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
  }: EditCouponUseCaseRequest): Promise<EditCouponUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new UserWithoutPermissionError());
    }

    const coupon = await this.couponsRepository.findById(id);

    if (!coupon) {
      return left(new ResourceNotFoundError('Coupon', id));
    }

    const currentCompanyId = coupon.get('companyId')?.toString();

    if (!user.isEmployee) return left(new UserWithoutPermissionError());

    if (!user.isAdmin && !currentCompanyId)
      return left(new UserWithoutPermissionError());

    if (
      !user.isAdmin &&
      currentCompanyId &&
      user.companyId?.toString() !== currentCompanyId
    )
      return left(new UserWithoutPermissionError());

    // Validate permission on new company if changing
    if (companyId !== undefined && companyId !== currentCompanyId) {
      if (!user.isAdmin && !companyId)
        return left(new UserWithoutPermissionError());

      if (
        !user.isAdmin &&
        companyId &&
        user.companyId?.toString() !== companyId
      )
        return left(new UserWithoutPermissionError());
    }

    coupon.update({
      name: name ?? coupon.get('name'),
      code: code ? code.toUpperCase() : coupon.get('code'),
      active: active ?? coupon.get('active'),
      type: type ?? coupon.get('type'),
      description: description ?? coupon.get('description'),
      fixedValue: fixedValue
        ? new Amount({ amount: fixedValue, isInteger: true })
        : coupon.get('fixedValue'),
      percentageValue: percentageValue ?? coupon.get('percentageValue'),
      isPercentage: isPercentage ?? coupon.get('isPercentage'),
      isFixed: isFixed ?? coupon.get('isFixed'),
      isSingleUse: isSingleUse ?? coupon.get('isSingleUse'),
      limitOfUses: limitOfUses ?? coupon.get('limitOfUses'),
      minimumOrderValue: minimumOrderValue
        ? new Amount({ amount: minimumOrderValue, isInteger: true })
        : coupon.get('minimumOrderValue'),
      minimumOrders: minimumOrders ?? coupon.get('minimumOrders'),
      maxDiscount: maxDiscount
        ? new Amount({ amount: maxDiscount, isInteger: true })
        : coupon.get('maxDiscount'),
      expiresAt: expiresAt ?? coupon.get('expiresAt'),
      companyId:
        companyId !== undefined
          ? resolveValue(companyId, null, (value) => new UniqueEntityID(value))
          : coupon.get('companyId'),
    });

    if (userIds !== undefined) {
      coupon.update({
        users: new CouponUserList(
          userIds.map((userId) =>
            CouponUser.create({
              userId: new UniqueEntityID(userId),
              couponId: coupon.id,
            }),
          ),
        ),
      });
    }

    if (categoryIds !== undefined) {
      coupon.update({
        categories: new CouponCategoryList(
          categoryIds.map((categoryId) =>
            CouponCategory.create({
              categoryId: new UniqueEntityID(categoryId),
              couponId: coupon.id,
            }),
          ),
        ),
      });
    }

    if (productIds !== undefined) {
      coupon.update({
        products: new CouponProductList(
          productIds.map((productId) =>
            CouponProduct.create({
              productId: new UniqueEntityID(productId),
              couponId: coupon.id,
            }),
          ),
        ),
      });
    }

    await this.couponsRepository.save(coupon);

    return right({
      coupon,
    });
  }
}
