import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Address, User } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { AddressesRepository, UsersRepository } from '../../repositories';

interface GetCurrentUserUseCaseRequest {
  userId: string;
}

type GetCurrentUserUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    user: User;
    defaultAddress: Address | null;
  }
>;

@Injectable()
export class GetCurrentUserUseCase {
  constructor(
    private usersRepository: UsersRepository,
    private addressesRepository: AddressesRepository,
  ) {}

  async execute({
    userId,
  }: GetCurrentUserUseCaseRequest): Promise<GetCurrentUserUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    let defaultAddress: Address | null = null;

    if (user.defaultAddressId) {
      defaultAddress = await this.addressesRepository.findById(
        user.defaultAddressId.toString(),
      );
    }

    return right({
      user,
      defaultAddress,
    });
  }
}
