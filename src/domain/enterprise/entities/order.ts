import { AggregateRoot } from '@/core/entities/aggregate-root';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { OrderLineList } from './order-line-list';
import { OrderCouponList } from './order-coupon-list';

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
  updatedAt?: Date;
  rejectedReason?: string | null;
  cancelledReason?: string | null;
  approvedAt?: Date | null;
  rejectedAt?: Date | null;
  cancelledAt?: Date | null;
  deliveredAt?: Date | null;
  finishedAt?: Date | null;

  clientId: UniqueEntityID;
  createdBy: UniqueEntityID;
  approvedBy?: UniqueEntityID | null;
  rejectedBy?: UniqueEntityID | null;
  cancelledBy?: UniqueEntityID | null;
  companyId: UniqueEntityID;

  latitude: number;
  longitude: number;
  deliveryAddress: string;
  deliveryNumber: string;
  deliveryPostalCode: string;
  deliveryComplement?: string | null;
  deliveryInstructions?: string | null;

  clientName: string;
  contactPhone: string;

  recipientName: string;
  recipientPhone: string;
  recipientDocument: string;

  observation?: string | null;
  appVersion?: string | null;

  deliveryFee: Amount;
  discount: Amount;
  subtotal: Amount;
  total: Amount;

  metadata?: Record<string, any>;

  lines: OrderLineList;
  coupons: OrderCouponList;
}

export class Order extends AggregateRoot<OrderProps> {
  get status() {
    return this.props.status;
  }

  get createdAt() {
    return this.props.createdAt;
  }

  get updatedAt() {
    return this.props.updatedAt;
  }

  get rejectedReason() {
    return this.props.rejectedReason;
  }

  get cancelledReason() {
    return this.props.cancelledReason;
  }

  get approvedAt() {
    return this.props.approvedAt;
  }

  get rejectedAt() {
    return this.props.rejectedAt;
  }

  get cancelledAt() {
    return this.props.cancelledAt;
  }

  get deliveredAt() {
    return this.props.deliveredAt;
  }

  get finishedAt() {
    return this.props.finishedAt;
  }

  get clientId() {
    return this.props.clientId;
  }

  get createdBy() {
    return this.props.createdBy;
  }

  get approvedBy() {
    return this.props.approvedBy;
  }

  get rejectedBy() {
    return this.props.rejectedBy;
  }

  get cancelledBy() {
    return this.props.cancelledBy;
  }

  get companyId() {
    return this.props.companyId;
  }

  get latitude() {
    return this.props.latitude;
  }

  get longitude() {
    return this.props.longitude;
  }

  get deliveryAddress() {
    return this.props.deliveryAddress;
  }

  get deliveryNumber() {
    return this.props.deliveryNumber;
  }

  get deliveryPostalCode() {
    return this.props.deliveryPostalCode;
  }

  get deliveryComplement() {
    return this.props.deliveryComplement;
  }

  get deliveryInstructions() {
    return this.props.deliveryInstructions;
  }

  get clientName() {
    return this.props.clientName;
  }

  get contactPhone() {
    return this.props.contactPhone;
  }

  get recipientName() {
    return this.props.recipientName;
  }

  get recipientPhone() {
    return this.props.recipientPhone;
  }

  get recipientDocument() {
    return this.props.recipientDocument;
  }

  get observation() {
    return this.props.observation;
  }

  get appVersion() {
    return this.props.appVersion;
  }

  get deliveryFee() {
    return this.props.deliveryFee;
  }

  get discount() {
    return this.props.discount;
  }

  get subtotal() {
    return this.props.subtotal;
  }

  get total() {
    return this.props.total;
  }

  get metadata() {
    return this.props.metadata;
  }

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
