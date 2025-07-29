import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  UserIdentifier,
  UserIdentifierProps,
} from '@/domain/enterprise/entities';
import { UserIdentifier as PrismaUserIdentifier, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaUserIdentifierMapper extends Mapper<
  UserIdentifier,
  PrismaUserIdentifier,
  Prisma.UserIdentifierUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'company_id',
      prismaKey: 'company_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'userId',
      prismaKey: 'user_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    { domainKey: 'type', prismaKey: 'type' },
    { domainKey: 'value', prismaKey: 'value' },
  ];

  toDomain(raw: PrismaUserIdentifier): UserIdentifier {
    const props = {} as UserIdentifierProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return UserIdentifier.create(props, new UniqueEntityID(raw.id));
  }
}
