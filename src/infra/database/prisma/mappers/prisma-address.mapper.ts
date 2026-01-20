import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Address, AddressProps } from '@/domain/enterprise/entities';
import { Address as PrismaAddress, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaAddressMapper extends Mapper<
  Address,
  PrismaAddress,
  Prisma.AddressUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'address', prismaKey: 'address' },
    { domainKey: 'addressNumber', prismaKey: 'address_num' },
    { domainKey: 'neighborhood', prismaKey: 'neighborhood' },
    { domainKey: 'city', prismaKey: 'city' },
    { domainKey: 'state', prismaKey: 'state' },
    { domainKey: 'country', prismaKey: 'country' },
    { domainKey: 'postalCode', prismaKey: 'postal_code' },
    { domainKey: 'complement', prismaKey: 'complement', defaultDomain: null },
    {
      domainKey: 'instructions',
      prismaKey: 'instructions',
      defaultDomain: null,
    },
    {
      domainKey: 'latitude',
      prismaKey: 'latitude',
      parserDomain: (value) => (value ? Number(value) : 0),
    },
    {
      domainKey: 'longitude',
      prismaKey: 'longitude',
      parserDomain: (value) => (value ? Number(value) : 0),
    },
    {
      domainKey: 'userId',
      prismaKey: 'user_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    {
      domainKey: 'updatedAt',
      prismaKey: 'updated_at',
      defaultPrisma: undefined,
    },
  ];

  toDomain(raw: PrismaAddress): Address {
    const props = {} as AddressProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Address.create(props, new UniqueEntityID(raw.id));
  }
}
