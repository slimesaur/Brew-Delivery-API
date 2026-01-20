import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Company, CompanyProps } from '@/domain/enterprise/entities/company';
import {
  OperatingHours,
  PaymentSettings,
} from '@/domain/enterprise/entities/value-objects';
import { Company as PrismaCompany, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaCompanyMapper extends Mapper<
  Company,
  PrismaCompany,
  Prisma.CompanyUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    {
      domainKey: 'shortName',
      prismaKey: 'short_name',
      defaultDomain: undefined,
    },
    { domainKey: 'phone', prismaKey: 'phone' },
    { domainKey: 'email', prismaKey: 'email' },
    {
      domainKey: 'cnpj',
      prismaKey: 'cnpj',
      parserPrisma: (value) => value?.replace(/\D/g, ''),
    },
    { domainKey: 'address', prismaKey: 'address' },
    { domainKey: 'addressNumber', prismaKey: 'address_num' },
    { domainKey: 'neighborhood', prismaKey: 'neighborhood' },
    { domainKey: 'city', prismaKey: 'city' },
    { domainKey: 'country', prismaKey: 'country' },
    {
      domainKey: 'latitude',
      prismaKey: 'latitude',
      parserDomain: (value) => Number(value),
    },
    {
      domainKey: 'longitude',
      prismaKey: 'longitude',
      parserDomain: (value) => Number(value),
    },
    {
      domainKey: 'tax',
      prismaKey: 'tax',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'postalCode', prismaKey: 'postal_code' },
    { domainKey: 'state', prismaKey: 'state' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    {
      domainKey: 'updatedAt',
      prismaKey: 'updated_at',
      defaultDomain: undefined,
    },
    {
      domainKey: 'deletedAt',
      prismaKey: 'deleted_at',
      defaultDomain: undefined,
    },
    { domainKey: 'isOpen', prismaKey: 'is_open' },
    {
      domainKey: 'operatingHours',
      prismaKey: 'operating_hours',
      defaultDomain: null,
      parserDomain: (value) => OperatingHours.fromJSON(value),
      parserPrisma: (value: OperatingHours | null | undefined) =>
        value?.toJSON() ?? null,
    },
    {
      domainKey: 'paymentSettings',
      prismaKey: 'payment_settings',
      defaultDomain: null,
      parserDomain: (value) => PaymentSettings.fromJSON(value),
      parserPrisma: (value: PaymentSettings | null | undefined) =>
        value?.toJSON() ?? null,
    },
  ];

  toDomain(raw: PrismaCompany): Company {
    const props = {} as CompanyProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Company.create(props, new UniqueEntityID(raw.id));
  }
}
