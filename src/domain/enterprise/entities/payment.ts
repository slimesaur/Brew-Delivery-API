import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { resolveValue } from '@/utils/resolve-value';

export type PaymentStatus = 'PENDING' | 'FINISHED' | 'CANCELLED' | 'FAILED';
export type PaymentMethod =
  | 'CREDIT_CARD'
  | 'PIX'
  | 'ON_DELIVERY'
  | 'IFOOD'
  | 'OPENDELIVERY';

export interface PaymentProps {
  orderId: UniqueEntityID;
  companyId: UniqueEntityID;
  status: PaymentStatus;
  method: PaymentMethod;
  paymentId?: string;
  cardId?: UniqueEntityID | null;
  metadata: Record<string, any>;
  createdAt: Date;
  amount: Amount;
  updatedAt?: Date;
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

  static fromJSON(json: any) {
    const payment = new Payment(
      {
        ...json,
        orderId: new UniqueEntityID(json.orderId),
        companyId: new UniqueEntityID(json.companyId),
        cardId: resolveValue(json.cardId, null, (id) => new UniqueEntityID(id)),
        amount: new Amount({ amount: json.amount }),
      },
      new UniqueEntityID(json.id),
    );

    return payment;
  }
}
