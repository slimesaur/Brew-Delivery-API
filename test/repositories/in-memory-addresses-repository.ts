import {
  AddressesRepository,
  AddressFilters,
} from '@/domain/application/repositories';
import { Address } from '@/domain/enterprise/entities';

export class InMemoryAddressesRepository implements AddressesRepository {
  public items: Address[] = [];

  async findById(id: string): Promise<Address | null> {
    const address = this.items.find((item) => item.id.toString() === id);

    if (!address) {
      return null;
    }

    return address;
  }

  async findByIdAndUserId(id: string, userId: string): Promise<Address | null> {
    const address = this.items.find(
      (item) =>
        item.id.toString() === id && item.get('userId').toString() === userId,
    );

    if (!address) {
      return null;
    }

    return address;
  }

  async findManyByUserId(
    userId: string,
    filters?: AddressFilters,
  ): Promise<Address[]> {
    let addresses = this.items.filter(
      (item) => item.get('userId').toString() === userId,
    );

    if (filters?.name) {
      addresses = addresses.filter((item) =>
        item.get('name').toLowerCase().includes(filters.name!.toLowerCase()),
      );
    }

    if (filters?.city) {
      addresses = addresses.filter((item) =>
        item.get('city').toLowerCase().includes(filters.city!.toLowerCase()),
      );
    }

    if (filters?.state) {
      addresses = addresses.filter((item) =>
        item.get('state').toLowerCase().includes(filters.state!.toLowerCase()),
      );
    }

    if (filters?.neighborhood) {
      addresses = addresses.filter((item) =>
        item
          .get('neighborhood')
          .toLowerCase()
          .includes(filters.neighborhood!.toLowerCase()),
      );
    }

    return addresses;
  }

  async create(address: Address): Promise<void> {
    this.items.push(address);
  }

  async save(address: Address): Promise<void> {
    const index = this.items.findIndex((item) => item.id.equals(address.id));

    if (index !== -1) {
      this.items[index] = address;
    }
  }

  async delete(address: Address): Promise<void> {
    const index = this.items.findIndex((item) => item.id.equals(address.id));

    if (index !== -1) {
      this.items.splice(index, 1);
    }
  }
}
