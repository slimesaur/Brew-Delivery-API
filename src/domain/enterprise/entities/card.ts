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
  deletedAt?: Date | null;
}

export class Card extends Entity<CardProps> {
  get name() {
    return this.props.name;
  }

  get gateway() {
    return this.props.gateway;
  }

  get lastFourDigits() {
    return this.props.lastFourDigits;
  }

  get cardId() {
    return this.props.cardId;
  }

  get userId() {
    return this.props.userId;
  }

  get metadata() {
    return this.props.metadata;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get deletedAt() {
    return this.props.deletedAt;
  }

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
