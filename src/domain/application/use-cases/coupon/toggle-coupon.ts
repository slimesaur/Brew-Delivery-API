import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { Coupon } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CouponsRepository, UsersRepository } from '../../repositories';

interface ToggleCouponUseCaseRequest {
  id: string;
  userId: string;
}

type ToggleCouponUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    coupon: Coupon;
  }
>;

@Injectable()
export class ToggleCouponUseCase {
  constructor(
    private couponsRepository: CouponsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    id,
    userId,
  }: ToggleCouponUseCaseRequest): Promise<ToggleCouponUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new UserWithoutPermissionError());
    }

    const coupon = await this.couponsRepository.findById(id);

    if (!coupon) {
      return left(new ResourceNotFoundError('coupon_id', id));
    }

    const companyId = coupon.get('companyId')?.toString();

    if (!user.isEmployee) return left(new UserWithoutPermissionError());

    if (!user.isAdmin && !companyId)
      return left(new UserWithoutPermissionError());

    if (!user.isAdmin && companyId && user.companyId?.toString() !== companyId)
      return left(new UserWithoutPermissionError());

    coupon.toggle();

    await this.couponsRepository.save(coupon);

    return right({
      coupon,
    });
  }
}
