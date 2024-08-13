import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export type PaymentStatus = 'PENDING' | 'FINISHED' | 'CANCELLED' | 'FAILED';
export type PaymentMethod = 'CREDIT_CARD' | 'PIX' | 'ON_DELIVERY';

export interface PaymentProps {
  orderId: UniqueEntityID;
  companyId: UniqueEntityID;
  status: PaymentStatus;
  method: PaymentMethod;
  paymentId?: UniqueEntityID | null;
  cardId?: UniqueEntityID | null;
  metadata: Record<string, any>;
  createdAt: Date;
  amount: Amount;
  updatedAt?: Date;
}

export class Payment extends Entity<PaymentProps> {
  get status() {
    return this.props.status;
  }

  get method() {
    return this.props.method;
  }

  get paymentId() {
    return this.props.paymentId;
  }

  get orderId() {
    return this.props.orderId;
  }

  get companyId() {
    return this.props.companyId;
  }

  get cardId() {
    return this.props.cardId;
  }

  get metadata() {
    return this.props.metadata;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get amount() {
    return this.props.amount;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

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
