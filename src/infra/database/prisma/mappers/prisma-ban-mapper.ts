import { Ban as PrismaBan, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Ban } from '@/domain/enterprise/entities';

export class PrismaBanMapper {
  static toDomain(raw: PrismaBan): Ban {
    return Ban.create(
      {
        createdBy: new UniqueEntityID(raw.created_by),
        type: raw.type,
        value: raw.value,
        createdAt: raw.created_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(ban: Ban): Prisma.BanUncheckedCreateInput {
    return {
      id: ban.id.toString(),
      created_by: ban.createdBy.toString(),
      type: ban.type,
      value: ban.value,
      created_at: ban.createdAt,
    };
  }
}
