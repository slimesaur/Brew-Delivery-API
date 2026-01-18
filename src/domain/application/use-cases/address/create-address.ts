import { Either, left, right } from '@/core/either';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ResourceNotFoundError } from '@/core/errors';
import { Address } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { AddressesRepository, UsersRepository } from '../../repositories';

interface CreateAddressUseCaseRequest {
  userId: string;
  name: string;
  address: string;
  addressNumber: string;
  neighborhood: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
  complement?: string | null;
  instructions?: string | null;
  latitude: number;
  longitude: number;
}

type CreateAddressUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    address: Address;
  }
>;

@Injectable()
export class CreateAddressUseCase {
  constructor(
    private addressesRepository: AddressesRepository,
    private usersRepository: UsersRepository,
  ) {}

  async execute({
    userId,
    name,
    address,
    addressNumber,
    neighborhood,
    city,
    state,
    country,
    postalCode,
    complement,
    instructions,
    latitude,
    longitude,
  }: CreateAddressUseCaseRequest): Promise<CreateAddressUseCaseResponse> {
    const user = await this.usersRepository.findById(userId);

    if (!user) {
      return left(new ResourceNotFoundError('user_id', userId));
    }

    const newAddress = Address.create({
      name,
      address,
      addressNumber,
      neighborhood,
      city,
      state,
      country,
      postalCode,
      complement,
      instructions,
      latitude,
      longitude,
      userId: new UniqueEntityID(userId),
    });

    await this.addressesRepository.create(newAddress);

    return right({
      address: newAddress,
    });
  }
}
