import { Either, left, right } from '@/core/either';
import {
  ResourceNotFoundError,
  UserWithoutPermissionError,
} from '@/core/errors';
import { CouponDetails } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { CouponsRepository, UsersRepository } from '../../repositories';

interface GetCouponByIdUseCaseRequest {
  id: string;
  userId: string;
}

type GetCouponByIdUseCaseResponse = Either<
  ResourceNotFoundError | UserWithoutPermissionError,
  {
    coupon: CouponDetails;
  }
>;

@Injectable()
export class GetCouponByIdUseCase {
  constructor(
    private couponsRepository: CouponsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    id,
    userId,
  }: GetCouponByIdUseCaseRequest): Promise<GetCouponByIdUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new UserWithoutPermissionError());
    }

    const coupon = await this.couponsRepository.findByIdWithRelations(id);

    if (!coupon) {
      return left(new ResourceNotFoundError('coupon_id', id));
    }

    const companyId = coupon.get('companyId')?.toString();

    if (!user.isEmployee) return left(new UserWithoutPermissionError());

    if (!user.isAdmin && !companyId)
      return left(new UserWithoutPermissionError());

    if (!user.isAdmin && companyId && user.companyId?.toString() !== companyId)
      return left(new UserWithoutPermissionError());

    return right({
      coupon,
    });
  }
}
