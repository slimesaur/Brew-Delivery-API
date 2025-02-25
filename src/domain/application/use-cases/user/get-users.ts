import { Either, right } from '@/core/either';
import { PaginationParams } from '@/core/repositories/pagination-params';
import { Injectable } from '@nestjs/common';

import {
  UsersRepository,
  PaginatedUserResult,
  PaginationUserParams,
} from '../../repositories';

type GetUsersUseCaseResponse = Either<null, PaginatedUserResult>;

@Injectable()
export class GetUsersUseCase {
  constructor(private usersRepository: UsersRepository) {}

  async execute(
    params?: PaginationUserParams,
  ): Promise<GetUsersUseCaseResponse> {
    const pagination = new PaginationParams(params);

    const users = await this.usersRepository.findMany(pagination);

    return right(users);
  }
}
