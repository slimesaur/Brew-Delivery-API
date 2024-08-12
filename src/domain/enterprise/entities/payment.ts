import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export type PaymentStatus = 'PENDING' | 'FINISHED' | 'CANCELED' | 'FAILED';
export type PaymentMethod = 'CREDIT_CARD' | 'PIX' | 'ON_DELIVERY';

export interface PaymentProps {
  status: PaymentStatus;
  method: PaymentMethod;
  paymentId: UniqueEntityID;
  orderId: UniqueEntityID;
  cardId: UniqueEntityID;
  metadata: Record<string, any>;
  createdAt: Date;
  updatedAt?: Date | null;
}

export class Payment extends Entity<PaymentProps> {
  static create(
    props: Optional<PaymentProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const payment = new Payment(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return payment;
  }
}
