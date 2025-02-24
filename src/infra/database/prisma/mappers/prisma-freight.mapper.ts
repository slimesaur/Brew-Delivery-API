import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Freight } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Freight as PrismaFreight, Prisma, Company } from '@prisma/client';

export class PrismaFreightMapper {
  static toDomain(raw: PrismaFreight & { company: Company | null }): Freight {
    return Freight.create(
      {
        companyId: resolveValue(
          raw.company_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        companyName: raw.company?.name || undefined,
        maxDistance: raw.max_distance,
        baseValue: new Amount({ amount: raw.base_value, isInteger: true }),
        perKmValue: new Amount({ amount: raw.per_km, isInteger: true }),
        otherValues: PrismaFreightMapper.decodeOtherValues(raw.other_values),
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(freight: Freight): Prisma.FreightUncheckedCreateInput {
    return {
      id: freight.id.toString(),
      company_id: freight.get('companyId')?.toString() || null,
      max_distance: freight.get('maxDistance'),
      base_value: freight.get('baseValue').integer,
      per_km: freight.get('perKmValue').integer,
      other_values: PrismaFreightMapper.encodeOtherValues(
        freight.get('otherValues'),
      ),
      created_at: freight.get('createdAt'),
      updated_at: freight.get('updatedAt'),
    };
  }

  static encodeOtherValues(otherValues: Record<string, Amount>) {
    if (!otherValues) return {};

    return Object.keys(otherValues).reduce((acc, key) => {
      return {
        ...acc,
        [key]: otherValues[key].integer,
      };
    }, {});
  }

  static decodeOtherValues(otherValues: Prisma.JsonValue) {
    if (!otherValues) return {};

    return Object.keys(otherValues).reduce((acc, key) => {
      return {
        ...acc,
        [key]: new Amount({ amount: otherValues[key], isInteger: true }),
      };
    }, {});
  }
}
