import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface OrderLineProps {
  companyId: UniqueEntityID;
  orderId: UniqueEntityID;
  productId?: UniqueEntityID | null;
  couponId?: UniqueEntityID | null;
  metadata?: Record<string, any>;
  sku?: string;
  ean?: string;
  name: string;
  quantity: number;
  unitPrice: Amount;
  subtotal: Amount;
  fixedDiscount: Amount;
  percentageDiscount: number;
  discount: Amount;
  total: Amount;
  createdAt: Date;
}

export class OrderLine extends Entity<OrderLineProps> {
  static create(
    props: Optional<OrderLineProps, 'createdAt'>,
    id?: UniqueEntityID,
  ) {
    const line = new OrderLine(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return line;
  }
}
