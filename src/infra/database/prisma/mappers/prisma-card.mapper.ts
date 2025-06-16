import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Card, CardProps } from '@/domain/enterprise/entities';
import { Card as PrismaCard, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaCardMapper extends Mapper<
  Card,
  PrismaCard,
  Prisma.CardUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    {
      domainKey: 'cardId',
      prismaKey: 'card_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'userId',
      prismaKey: 'user_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    { domainKey: 'gateway', prismaKey: 'gateway' },
    { domainKey: 'lastFourDigits', prismaKey: 'last4' },
    {
      domainKey: 'metadata',
      prismaKey: 'meta',
      defaultDomain: {},
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
  ];

  toDomain(raw: PrismaCard): Card {
    const props = {} as CardProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Card.create(props, new UniqueEntityID(raw.id));
  }
}
