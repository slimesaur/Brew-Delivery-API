import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface OrderEventProps {
  orderId: UniqueEntityID;
  code: string;
  name: string;
  description: string;
  externalId?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export class OrderEvent extends Entity<OrderEventProps> {
  static create(
    props: Optional<OrderEventProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const event = new OrderEvent(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    if (!event.props.externalId) {
      event.props.externalId = event.id.toString();
    }

    return event;
  }
}
