import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { resolveValue } from '@/utils/resolve-value';

export interface OrderLineProps {
  companyId: UniqueEntityID;
  orderId: UniqueEntityID;
  productId?: UniqueEntityID | null;
  couponId?: UniqueEntityID | null;
  metadata?: Record<string, any>;
  externalId?: string;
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

  static fromJSON(json: any) {
    const line = new OrderLine(
      {
        ...json,
        companyId: new UniqueEntityID(json.companyId),
        orderId: new UniqueEntityID(json.orderId),
        productId: resolveValue(
          json.productId,
          null,
          (id) => new UniqueEntityID(id),
        ),
        couponId: resolveValue(
          json.couponId,
          null,
          (id) => new UniqueEntityID(id),
        ),
        unitPrice: new Amount({ amount: json.unitPrice || 0 }),
        subtotal: new Amount({ amount: json.subtotal || 0 }),
        fixedDiscount: new Amount({ amount: json.fixedDiscount || 0 }),
        percentageDiscount: json.percentageDiscount || 0,
        discount: new Amount({ amount: json.discount || 0 }),
        total: new Amount({ amount: json.total || 0 }),
      },
      new UniqueEntityID(json.id),
    );

    return line;
  }
}
