import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { resolveValue } from '@/utils/resolve-value';

export interface OrderEventProps {
  orderId: UniqueEntityID;
  code: string;
  name: string;
  description: string;
  processed: boolean;
  externalId?: string;
  metadata?: Record<string, any>;
  createdAt: Date;
}

export class OrderEvent extends Entity<OrderEventProps> {
  static create(
    props: Optional<OrderEventProps, 'createdAt' | 'processed'>,
    id?: UniqueEntityID,
  ) {
    const event = new OrderEvent(
      {
        ...props,
        processed: props.processed ?? false,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    if (!event.props.externalId) {
      event.props.externalId = event.id.toString();
    }

    return event;
  }

  static fromJSON(json: any) {
    const event = new OrderEvent(
      {
        ...json,
        orderId: resolveValue(
          json.orderId,
          null,
          (id) => new UniqueEntityID(id),
        ),
      },
      new UniqueEntityID(json.id),
    );

    return event;
  }
}
