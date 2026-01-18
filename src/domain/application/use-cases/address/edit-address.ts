import { Either, left, right } from '@/core/either';
import { ResourceNotFoundError } from '@/core/errors';
import { Address } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { AddressesRepository } from '../../repositories';

interface EditAddressUseCaseRequest {
  addressId: string;
  userId: string;
  name?: string;
  address?: string;
  addressNumber?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  country?: string;
  postalCode?: string;
  complement?: string | null;
  instructions?: string | null;
  latitude?: number;
  longitude?: number;
}

type EditAddressUseCaseResponse = Either<
  ResourceNotFoundError,
  {
    address: Address;
  }
>;

@Injectable()
export class EditAddressUseCase {
  constructor(private addressesRepository: AddressesRepository) {}

  async execute({
    addressId,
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
  }: EditAddressUseCaseRequest): Promise<EditAddressUseCaseResponse> {
    const existingAddress = await this.addressesRepository.findByIdAndUserId(
      addressId,
      userId,
    );

    if (!existingAddress) {
      return left(new ResourceNotFoundError('address_id', addressId));
    }

    existingAddress.update({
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
    });

    await this.addressesRepository.save(existingAddress);

    return right({
      address: existingAddress,
    });
  }
}
