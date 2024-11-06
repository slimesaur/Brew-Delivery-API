import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Card, CardProps } from '@/domain/enterprise/entities';
import { Card as PrismaCard, Prisma } from '@prisma/client';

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
      name: card.get('name'),
      card_id: card.get('cardId').toString(),
      gateway: card.get('gateway'),
      last4: card.get('lastFourDigits'),
      user_id: card.get('userId').toString(),
      meta: card.get('metadata'),
      created_at: card.get('createdAt'),
      deleted_at: card.get('deletedAt'),
    };
  }
}
