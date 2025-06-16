import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderEvent, OrderEventProps } from '@/domain/enterprise/entities';
import { OrderEvent as PrismaOrderEvent, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaOrderEventMapper extends Mapper<
  OrderEvent,
  PrismaOrderEvent,
  Prisma.OrderEventUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'orderId',
      prismaKey: 'order_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    { domainKey: 'code', prismaKey: 'code' },
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'description', prismaKey: 'description' },
    {
      domainKey: 'externalId',
      prismaKey: 'external_id',
      defaultDomain: undefined,
    },
    {
      domainKey: 'metadata',
      prismaKey: 'meta',
      defaultPrisma: {},
    },
    { domainKey: 'processed', prismaKey: 'processed' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
  ];

  toDomain(raw: PrismaOrderEvent): OrderEvent {
    const props = {} as OrderEventProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return OrderEvent.create(props, new UniqueEntityID(raw.id));
  }
}
