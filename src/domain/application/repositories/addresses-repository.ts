import { Address } from '../../enterprise/entities/address';

export interface AddressFilters {
  name?: string;
  city?: string;
  state?: string;
  neighborhood?: string;
}

export abstract class AddressesRepository {
  abstract findById(id: string): Promise<Address | null>;
  abstract findByIdAndUserId(
    id: string,
    userId: string,
  ): Promise<Address | null>;
  abstract findManyByUserId(
    userId: string,
    filters?: AddressFilters,
  ): Promise<Address[]>;
  abstract create(address: Address): Promise<void>;
  abstract save(address: Address): Promise<void>;
  abstract delete(address: Address): Promise<void>;
}
