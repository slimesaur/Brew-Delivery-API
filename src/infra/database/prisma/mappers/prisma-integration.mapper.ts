import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Integration,
  IntegrationProps,
  IntegrationStatus,
} from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import {
  Integration as PrismaIntegration,
  IntegrationStatus as PrismaIntegrationStatus,
  Prisma,
} from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaIntegrationMapper extends Mapper<
  Integration,
  PrismaIntegration,
  Prisma.IntegrationUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'provider', prismaKey: 'provider' },
    {
      domainKey: 'status',
      prismaKey: 'status',
      defaultDomain: 'ACTIVE',
      parserDomain: (value: PrismaIntegrationStatus): IntegrationStatus =>
        value as IntegrationStatus,
      parserPrisma: (value: IntegrationStatus): PrismaIntegrationStatus =>
        value as PrismaIntegrationStatus,
    },
    { domainKey: 'credentials', prismaKey: 'credentials', defaultDomain: {} },
    {
      domainKey: 'externalId',
      prismaKey: 'external_id',
      defaultDomain: null,
    },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) =>
        resolveValue(value, null, (id) => new UniqueEntityID(id)),
    },
    { domainKey: 'expiresAt', prismaKey: 'expires_at', defaultDomain: null },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at', defaultDomain: null },
  ];

  toDomain(raw: PrismaIntegration): Integration {
    const props = {} as IntegrationProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Integration.create(props, new UniqueEntityID(raw.id));
  }
}
