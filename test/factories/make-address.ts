import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Address, AddressProps } from '@/domain/enterprise/entities/address';
import { PrismaAddressMapper } from '@/infra/database/prisma/mappers';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';

export function makeAddress(
  override: Partial<AddressProps> = {},
  id?: UniqueEntityID,
) {
  const address = Address.create(
    {
      name: faker.helpers.arrayElement(['Casa', 'Trabalho', 'Outro']),
      address: faker.location.street(),
      addressNumber: faker.location.buildingNumber(),
      neighborhood: faker.location.county(),
      city: faker.location.city(),
      state: faker.location.state({ abbreviated: true }),
      country: 'Brasil',
      postalCode: faker.location.zipCode('#####-###'),
      complement: faker.helpers.maybe(() => faker.location.secondaryAddress()),
      instructions: faker.helpers.maybe(() => faker.lorem.sentence()),
      latitude: faker.location.latitude(),
      longitude: faker.location.longitude(),
      userId: new UniqueEntityID(),
      ...override,
    },
    id,
  );

  return address;
}

@Injectable()
export class AddressFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaAddress(data: Partial<AddressProps> = {}): Promise<Address> {
    const address = makeAddress(data);

    await this.prisma.address.create({
      data: new PrismaAddressMapper().toPrisma(address),
    });

    return address;
  }
}
