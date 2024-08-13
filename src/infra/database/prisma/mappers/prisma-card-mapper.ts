import { Card as PrismaCard, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Card, CardProps } from '@/domain/enterprise/entities';

export class PrismaCardMapper {
  static toDomain(raw: PrismaCard): Card {
    return Card.create(
      {
        name: raw.name,
        cardId: new UniqueEntityID(raw.card_id),
        userId: new UniqueEntityID(raw.user_id),
        gateway: raw.gateway,
        lastFourDigits: raw.last4,
        metadata: (raw.meta ?? {}) as CardProps['metadata'],
        createdAt: raw.created_at,
        deletedAt: raw.deleted_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(card: Card): Prisma.CardUncheckedCreateInput {
    return {
      id: card.id.toString(),
      name: card.name,
      card_id: card.cardId.toString(),
      gateway: card.gateway,
      last4: card.lastFourDigits,
      user_id: card.userId.toString(),
      meta: card.metadata,
      created_at: card.createdAt,
      deleted_at: card.deletedAt,
    };
  }
}
