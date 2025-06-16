import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Ban, BanProps } from '@/domain/enterprise/entities';
import { Ban as PrismaBan, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaBanMapper extends Mapper<
  Ban,
  PrismaBan,
  Prisma.BanUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'createdBy',
      prismaKey: 'created_by',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    { domainKey: 'type', prismaKey: 'type' },
    { domainKey: 'value', prismaKey: 'value' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
  ];

  toDomain(raw: PrismaBan): Ban {
    const props = {} as BanProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Ban.create(props, new UniqueEntityID(raw.id));
  }
}
