import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Metadata, MetadataProps } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Metadata as PrismaMetadata, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaMetadataMapper extends Mapper<
  Metadata,
  PrismaMetadata,
  Prisma.MetadataUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'code', prismaKey: 'code' },
    { domainKey: 'meta', prismaKey: 'meta', defaultDomain: {} },
    { domainKey: 'provider', prismaKey: 'provider' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    {
      domainKey: 'expiresAt',
      prismaKey: 'expires_at',
    },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      defaultDomain: null,
      parserDomain: (value) =>
        resolveValue(value, null, (id) => new UniqueEntityID(id)),
    },
  ];

  toDomain(raw: PrismaMetadata): Metadata {
    const props = {} as MetadataProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Metadata.create(props, new UniqueEntityID(raw.id));
  }
}
