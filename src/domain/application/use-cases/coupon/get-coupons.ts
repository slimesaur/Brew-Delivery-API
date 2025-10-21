import { Either, left, right } from '@/core/either';
import { UserWithoutPermissionError } from '@/core/errors';
import { Injectable } from '@nestjs/common';

import {
  CouponFilters,
  CouponsRepository,
  PaginatedCouponResult,
  PaginationCouponParams,
  UsersRepository,
} from '../../repositories';

interface GetCouponsUseCaseRequest extends PaginationCouponParams {
  userId: string;
}

type GetCouponsUseCaseResponse = Either<
  UserWithoutPermissionError,
  PaginatedCouponResult
>;

@Injectable()
export class GetCouponsUseCase {
  constructor(
    private couponsRepository: CouponsRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    userId,
    ...params
  }: GetCouponsUseCaseRequest): Promise<GetCouponsUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new UserWithoutPermissionError());
    }

    if (!user.isEmployee) return left(new UserWithoutPermissionError());

    if (!user.isAdmin) {
      params.filter = {
        ...(params.filter || {}),
        companyId: user.companyId!.toString(),
      };
    }

    const result = await this.couponsRepository.findMany(params);

    return right(result);
  }
}
