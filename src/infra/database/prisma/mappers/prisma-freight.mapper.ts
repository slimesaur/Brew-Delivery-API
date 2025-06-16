import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Freight, FreightProps } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Freight as PrismaFreight, Prisma, Company } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

type RawFreight = PrismaFreight & { company: Company | null };

export class PrismaFreightMapper extends Mapper<
  Freight,
  RawFreight,
  Prisma.FreightUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      defaultDomain: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'maxDistance', prismaKey: 'max_distance' },
    {
      domainKey: 'baseValue',
      prismaKey: 'base_value',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'perKmValue',
      prismaKey: 'per_km',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'otherValues',
      prismaKey: 'other_values',
      parserDomain: PrismaFreightMapper.decodeOtherValues,
      parserPrisma: PrismaFreightMapper.encodeOtherValues,
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
  ];

  toDomain(raw: RawFreight): Freight {
    const props = {} as FreightProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    // Campo que depende de join (Company.name)
    props.companyName = raw.company?.name || undefined;

    return Freight.create(props, new UniqueEntityID(raw.id));
  }

  static encodeOtherValues(
    otherValues: Record<string, Amount>,
  ): Record<string, number> {
    if (!otherValues) return {};

    return Object.keys(otherValues).reduce(
      (acc, key) => {
        return {
          ...acc,
          [key]: otherValues[key].integer,
        };
      },
      {} as Record<string, number>,
    );
  }

  static decodeOtherValues(
    otherValues: Prisma.JsonValue,
  ): Record<string, Amount> {
    if (!otherValues) return {};

    return Object.keys(otherValues).reduce(
      (acc, key) => {
        return {
          ...acc,
          [key]: new Amount({ amount: otherValues[key], isInteger: true }),
        };
      },
      {} as Record<string, Amount>,
    );
  }
}
