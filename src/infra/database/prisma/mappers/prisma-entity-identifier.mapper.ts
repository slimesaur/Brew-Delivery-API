import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  EntityIdentifier,
  EntityIdentifierProps,
} from '@/domain/enterprise/entities';
import {
  EntityIdentifier as PrismaEntityIdentifier,
  Prisma,
} from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaEntityIdentifierMapper extends Mapper<
  EntityIdentifier,
  PrismaEntityIdentifier,
  Prisma.EntityIdentifierUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) => (value ? new UniqueEntityID(value) : null),
    },
    {
      domainKey: 'userId',
      prismaKey: 'user_id',
      parserDomain: (value) => (value ? new UniqueEntityID(value) : null),
    },
    {
      domainKey: 'productTemplateId',
      prismaKey: 'product_template_id',
      parserDomain: (value) => (value ? new UniqueEntityID(value) : null),
    },
    {
      domainKey: 'categoryId',
      prismaKey: 'category_id',
      parserDomain: (value) => (value ? new UniqueEntityID(value) : null),
    },
    { domainKey: 'type', prismaKey: 'type' },
    { domainKey: 'value', prismaKey: 'value' },
  ];

  toDomain(raw: PrismaEntityIdentifier): EntityIdentifier {
    const props = {} as EntityIdentifierProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return EntityIdentifier.create(props, new UniqueEntityID(raw.id));
  }
}
