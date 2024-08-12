import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export type CardStatus = 'PENDING' | 'FINISHED' | 'CANCELED' | 'FAILED';
export type CardMethod = 'CREDIT_CARD' | 'PIX' | 'ON_DELIVERY';

export interface CardProps {
  name: string;
  gateway: string;
  lastFourDigits: string;
  cardId: UniqueEntityID;
  userId: UniqueEntityID;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt?: Date | null;
  deletedAt?: Date | null;
}

export class Card extends Entity<CardProps> {
  static create(props: Optional<CardProps, 'createdAt'>, id?: UniqueEntityID) {
    const card = new Card(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return card;
  }
}
