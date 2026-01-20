import { Either, right } from '@/core/either';
import { Address } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { AddressesRepository, AddressFilters } from '../../repositories';

interface GetUserAddressesUseCaseRequest {
  userId: string;
  filters?: AddressFilters;
}

type GetUserAddressesUseCaseResponse = Either<
  null,
  {
    addresses: Address[];
  }
>;

@Injectable()
export class GetUserAddressesUseCase {
  constructor(private addressesRepository: AddressesRepository) {}

  async execute({
    userId,
    filters,
  }: GetUserAddressesUseCaseRequest): Promise<GetUserAddressesUseCaseResponse> {
    const addresses = await this.addressesRepository.findManyByUserId(
      userId,
      filters,
    );

    return right({
      addresses,
    });
  }
}
