import { AggregateRoot } from '@/core/entities/aggregate-root';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { OrderLineList } from './order-line-list';
import { OrderCoupon } from './order-coupon';

export type OrderStatus =
  | 'DRAFT' // This status is used to represent an order that is being created but not yet submitted.
  | 'PENDING_PAYMENT' // This status is used to represent an order that is waiting for payment.
  | 'PROCESSING_PAYMENT' // This status is used to represent an order that is being processed by the payment gateway.
  | 'PENDING' // This status is used to represent an order that is waiting for approval.
  | 'APPROVED' // This status is used to represent an order that has been approved.
  | 'REJECTED' // This status is used to represent an order that has been rejected.
  | 'CANCELLED' // This status is used to represent an order that has been cancelled.
  | 'DELIVERING' // This status is used to represent an order that is being delivered.
  | 'FINISHED'; // This status is used to represent an order that has been delivered and finished.

export interface OrderProps {
  status: OrderStatus;
  createdAt: Date;
  updatedAt?: Date | null;
  rejectedReason?: string;
  cancelledReason?: string;
  approvedAt?: Date;
  rejectedAt?: Date;
  cancelledAt?: Date;
  deliveredAt?: Date;
  finishedAt?: Date;

  clientId: UniqueEntityID;
  createdBy: UniqueEntityID;
  approvedBy?: UniqueEntityID;
  rejectedBy?: UniqueEntityID;
  cancelledBy?: UniqueEntityID;
  companyId: UniqueEntityID;

  latitude: number;
  longitude: number;
  deliveryAddress: string;
  deliveryNumber: string;
  deliveryPostalCode: string;
  deliveryComplement?: string;

  clientName: string;
  contactPhone: string;

  recipientName: string;
  recipientPhone: string;
  recipientDocument?: string;
  recipientDeliveryInstructions?: string;

  observation?: string;
  appVersion?: string;

  deliveryFee: Amount;
  totalDiscount: Amount;
  subtotal: Amount;
  total: Amount;

  lines: OrderLineList[];
  coupons: OrderCoupon[];
}

export class Order extends AggregateRoot<OrderProps> {
  static create(props: Optional<OrderProps, 'createdAt'>, id?: UniqueEntityID) {
    const order = new Order(
      {
        ...props,
        createdAt: props.createdAt ?? new Date(),
      },
      id,
    );

    return order;
  }
}
