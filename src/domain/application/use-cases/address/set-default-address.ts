import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { User } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { AddressesRepository, UsersRepository } from '../../repositories';

interface SetDefaultAddressUseCaseRequest {
  addressId: string;
  userId: string;
}

type SetDefaultAddressUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    user: User;
  }
>;

@Injectable()
export class SetDefaultAddressUseCase {
  constructor(
    private addressesRepository: AddressesRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    addressId,
    userId,
  }: SetDefaultAddressUseCaseRequest): Promise<SetDefaultAddressUseCaseResponse> {
    const address = await this.addressesRepository.findByIdAndUserId(
      addressId,
      userId,
    );

    if (!address) {
      return left(new ResourceNotFoundError('address_id', addressId));
    }

    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    user.defaultAddressId = new UniqueEntityID(addressId);
    await this.usersRepository.save(user);

    return right({
      user,
    });
  }
}
