import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Address } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { AddressesRepository, UsersRepository } from '../../repositories';

interface DeleteAddressUseCaseRequest {
  addressId: string;
  userId: string;
}

type DeleteAddressUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    address: Address;
  }
>;

@Injectable()
export class DeleteAddressUseCase {
  constructor(
    private addressesRepository: AddressesRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    addressId,
    userId,
  }: DeleteAddressUseCaseRequest): Promise<DeleteAddressUseCaseResponse> {
    const address = await this.addressesRepository.findByIdAndUserId(
      addressId,
      userId,
    );

    if (!address) {
      return left(new ResourceNotFoundError('address_id', addressId));
    }

    const user = await this.usersRepository.findById(userId);

    if (user && user.defaultAddressId?.toString() === addressId) {
      user.defaultAddressId = null;
      await this.usersRepository.save(user);
    }

    await this.addressesRepository.delete(address);

    return right({
      address,
    });
  }
}
