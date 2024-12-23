import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Sequence } from '@/domain/enterprise/entities';
import { Sequence as PrismaSequence, Prisma } from '@prisma/client';

export class PrismaSequenceMapper {
  static toDomain(raw: PrismaSequence): Sequence {
    return Sequence.create(
      {
        company_id: new UniqueEntityID(raw.company_id),
        key: raw.key,
        value: raw.value,
        name: raw.name || undefined,
        prefix: raw.prefix || undefined,
        suffix: raw.suffix || undefined,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(sequence: Sequence): Prisma.SequenceUncheckedCreateInput {
    return {
      id: sequence.id.toString(),
      company_id: sequence.get('company_id').toString(),
      key: sequence.get('key'),
      name: sequence.get('name'),
      prefix: sequence.get('prefix'),
      suffix: sequence.get('suffix'),
      value: sequence.get('value'),
    };
  }
}
