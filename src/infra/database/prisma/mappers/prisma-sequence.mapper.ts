import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Sequence, SequenceProps } from '@/domain/enterprise/entities';
import { Sequence as PrismaSequence, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaSequenceMapper extends Mapper<
  Sequence,
  PrismaSequence,
  Prisma.SequenceUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'company_id',
      prismaKey: 'company_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    { domainKey: 'key', prismaKey: 'key' },
    { domainKey: 'value', prismaKey: 'value' },
    { domainKey: 'name', prismaKey: 'name', defaultDomain: undefined },
    { domainKey: 'prefix', prismaKey: 'prefix', defaultDomain: undefined },
    { domainKey: 'suffix', prismaKey: 'suffix', defaultDomain: undefined },
    { domainKey: 'padding', prismaKey: 'padding', defaultDomain: undefined },
  ];

  toDomain(raw: PrismaSequence): Sequence {
    const props = {} as SequenceProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Sequence.create(props, new UniqueEntityID(raw.id));
  }
}
