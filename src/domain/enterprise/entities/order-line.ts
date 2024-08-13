import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';

export interface OrderLineProps {
  companyId: UniqueEntityID;
  orderId: UniqueEntityID;
  productId: UniqueEntityID;
  couponId?: UniqueEntityID | null;
  sku: string;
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
  get companyId() {
    return this.props.companyId;
  }

  get orderId() {
    return this.props.orderId;
  }

  get productId() {
    return this.props.productId;
  }

  get couponId() {
    return this.props.couponId;
  }

  get sku() {
    return this.props.sku;
  }

  get name() {
    return this.props.name;
  }

  get quantity() {
    return this.props.quantity;
  }

  get unitPrice() {
    return this.props.unitPrice;
  }

  get subtotal() {
    return this.props.subtotal;
  }

  get fixedDiscount() {
    return this.props.fixedDiscount;
  }

  get percentageDiscount() {
    return this.props.percentageDiscount;
  }

  get discount() {
    return this.props.discount;
  }

  get total() {
    return this.props.total;
  }

  get createdAt() {
    return this.props.createdAt;
  }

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
