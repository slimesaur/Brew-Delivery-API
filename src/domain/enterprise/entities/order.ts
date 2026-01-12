import { AggregateRoot } from '@/core/entities/aggregate-root';
import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import { resolveValue } from '@/utils/resolve-value';

import {
  OrderChangeEvent,
  OrderEventPendingEvent,
  OrderStatusChangeEvent,
} from '../events';
import { DeliveryType } from './delivery-type';
import { OrderCouponList } from './order-coupon-list';
import { OrderEvent, OrderEventProps } from './order-event';
import { OrderEventList } from './order-event-list';
import { OrderLine, OrderLineProps } from './order-line';
import { OrderLineList } from './order-line-list';
import { Payment, PaymentProps } from './payment';
import { PaymentList } from './payment-list';

export type OrderStatus =
  | 'DRAFT' // that is being created but not yet submitted.
  | 'PENDING_PAYMENT' // that is waiting for payment.
  | 'PROCESSING_PAYMENT' // that is being processed by the payment gateway.
  | 'PENDING' // that is waiting for approval.
  | 'APPROVED' // that has been approved.
  | 'REJECTED' // that has been rejected.
  | 'CANCELLED' // that has been cancelled.
  | 'DELIVERING' // that is being delivered.
  | 'FINISHED'; // that has been delivered and finished.

export type OrderDeliveryStatus =
  | 'CREATED' // that has been created.
  | 'PENDING' // that is waiting for delivery.
  | 'ON_GOING' // that is being delivered.
  | 'DELIVERED' // that has been delivered.
  | 'CANCELLED' // that has been cancelled.
  | 'REJECTED'; // that has been rejected.

export type OrderInvoiceStatus =
  | 'PENDING' // that is waiting for invoice.
  | 'PROCESSING' // that is being processed for invoice.
  | 'ISSUED' // that has been issued.
  | 'CANCELLED' // that has been cancelled.
  | 'ERROR'; // that has an error in the invoice.

export type OrderProvider =
  | 'APP'
  | 'BACKOFFICE'
  | 'IFOOD'
  | 'OPENDELIVERY'
  | 'UBER_EATS'
  | 'RAPPI'
  | 'DELIVERY_CENTER'
  | 'OTHER';

export interface OrderProps {
  displayId?: string;
  status: OrderStatus;
  externalId?: string;
  provider: OrderProvider;
  createdAt: Date;
  updatedAt?: Date;
  rejectedReason?: string | null;
  cancelledReason?: string | null;
  approvedAt?: Date | null;
  rejectedAt?: Date | null;
  cancelledAt?: Date | null;
  deliveredAt?: Date | null;
  finishedAt?: Date | null;

  clientId?: UniqueEntityID | null;
  createdBy?: UniqueEntityID | null;
  approvedBy?: UniqueEntityID | null;
  rejectedBy?: UniqueEntityID | null;
  cancelledBy?: UniqueEntityID | null;
  companyId: UniqueEntityID;
  integrationId?: UniqueEntityID | null;

  latitude: number;
  longitude: number;
  deliveryAddress: string;
  deliveryNumber: string;
  deliveryNeighborhood: string;
  deliveryCity: string;
  deliveryState: string;
  deliveryCountry: string;
  deliveryPostalCode: string;
  deliveryComplement?: string | null;
  deliveryInstructions?: string | null;
  deliveryStatus?: OrderDeliveryStatus;
  deliveryId?: string | null;

  invoiceStatus?: OrderInvoiceStatus | null;
  invoiceId?: string | null;
  invoiceIssuedAt?: Date | null;
  invoiceCancelledAt?: Date | null;

  clientName: string;
  contactPhone: string;

  recipientName: string;
  recipientPhone: string;
  recipientDocument: string;

  observation?: string | null;
  appVersion?: string | null;
  localizer?: string | null;

  deliveryFee: Amount;
  discount: Amount;
  subtotal: Amount;
  total: Amount;

  deliveryType?: DeliveryType;

  metadata?: Record<string, any>;

  events: OrderEventList;
  lines: OrderLineList;
  coupons: OrderCouponList;
  payments: PaymentList;
}

export class Order extends AggregateRoot<OrderProps> {
  static create(
    props: Optional<
      OrderProps,
      'createdAt' | 'lines' | 'coupons' | 'events' | 'payments' | 'provider'
    >,
    id?: UniqueEntityID,
  ) {
    const order = new Order(
      {
        ...props,
        provider: props.provider ?? 'BACKOFFICE',
        deliveryType: props.deliveryType ?? 'DELIVERY',
        createdAt: props.createdAt ?? new Date(),
        lines: props.lines ?? new OrderLineList(),
        coupons: props.coupons ?? new OrderCouponList(),
        events: props.events ?? new OrderEventList(),
        payments: props.payments ?? new PaymentList(),
      },
      id,
    );

    return order;
  }

  static fromJSON(json: any) {
    const lines = OrderLineList.fromJSON(json.lines);
    const coupons = OrderCouponList.fromJSON(json.coupons);
    const events = OrderEventList.fromJSON(json.events);
    const payments = PaymentList.fromJSON(json.payments);

    const order = new Order(
      {
        ...json,
        clientId: resolveValue(
          json.clientId,
          null,
          (id) => new UniqueEntityID(id),
        ),
        createdBy: resolveValue(
          json.createdBy,
          null,
          (id) => new UniqueEntityID(id),
        ),
        approvedBy: resolveValue(
          json.approvedBy,
          null,
          (id) => new UniqueEntityID(id),
        ),
        rejectedBy: resolveValue(
          json.rejectedBy,
          null,
          (id) => new UniqueEntityID(id),
        ),
        cancelledBy: resolveValue(
          json.cancelledBy,
          null,
          (id) => new UniqueEntityID(id),
        ),
        companyId: new UniqueEntityID(json.companyId),
        integrationId: resolveValue(
          json.integrationId,
          null,
          (id) => new UniqueEntityID(id),
        ),
        deliveryFee: new Amount({ amount: json.deliveryFee || 0 }),
        discount: new Amount({ amount: json.discount || 0 }),
        subtotal: new Amount({ amount: json.subtotal || 0 }),
        total: new Amount({ amount: json.total || 0 }),
        lines,
        coupons,
        events,
        payments,
      },
      new UniqueEntityID(json.id),
    );

    return order;
  }

  get deliveryType(): DeliveryType {
    return (
      this.props.deliveryType ||
      this.props?.metadata?.deliveryType ||
      'DELIVERY'
    );
  }

  addEvent(
    props: Optional<OrderEventProps, 'createdAt' | 'processed' | 'orderId'>,
  ) {
    const event = OrderEvent.create({ ...props, orderId: this.id });
    this.props.events.add(event);
    if (!props.processed) {
      this.addDomainEvent(new OrderEventPendingEvent(this, event));
    }
  }

  addLine(
    line: Optional<OrderLineProps, 'createdAt' | 'companyId' | 'orderId'>,
  ) {
    this.props.lines.add(
      OrderLine.create({
        ...line,
        orderId: this.id,
        companyId: this.props.companyId,
      }),
    );
    this.dispatchChangeEvent();
  }

  addPayment(
    payment: Optional<PaymentProps, 'createdAt' | 'companyId' | 'orderId'>,
  ) {
    this.props.payments.add(
      Payment.create({
        ...payment,
        orderId: this.id,
        companyId: this.props.companyId,
      }),
    );
    this.dispatchChangeEvent();
  }

  public approve(userId: UniqueEntityID | null, date?: Date) {
    this.update({
      approvedAt: date || new Date(),
      approvedBy: userId,
      status: 'APPROVED',
    });
    this.addDomainEvent(new OrderStatusChangeEvent(this));
  }

  public startPreparation() {
    const metadata = this.props.metadata || {};
    this.update({
      updatedAt: new Date(),
      status: 'APPROVED',
      metadata: {
        ...metadata,
        start_preparation: true,
      },
    });
    this.addDomainEvent(new OrderStatusChangeEvent(this));
  }

  public markAsReady() {
    const metadata = this.props.metadata || {};
    this.update({
      updatedAt: new Date(),
      status: 'APPROVED',
      metadata: {
        ...metadata,
        mark_as_ready: true,
      },
    });
    this.addDomainEvent(new OrderStatusChangeEvent(this));
  }

  public dispatch() {
    this.update({
      updatedAt: new Date(),
      status: 'DELIVERING',
    });
    this.addDomainEvent(new OrderStatusChangeEvent(this));
  }

  public cancel(userId: UniqueEntityID | null, reason: string, date?: Date) {
    this.update({
      cancelledBy: userId,
      cancelledReason: reason,
      cancelledAt: date || new Date(),
      status: 'CANCELLED',
    });
    this.addDomainEvent(new OrderStatusChangeEvent(this));
  }

  public finish(date?: Date) {
    this.update({
      updatedAt: new Date(),
      status: 'FINISHED',
      finishedAt: date || new Date(),
    });
    this.addDomainEvent(new OrderStatusChangeEvent(this));
  }

  public reject(userId: UniqueEntityID, reason: string) {
    this.update({
      rejectedBy: userId,
      rejectedReason: reason,
      rejectedAt: new Date(),
      status: 'REJECTED',
    });
    this.addDomainEvent(new OrderStatusChangeEvent(this));
  }

  public update(props: Partial<Pick<OrderProps, keyof OrderProps>>) {
    super.update(props);

    this.dispatchChangeEvent();
  }

  private dispatchChangeEvent() {
    if (this.props.status !== 'DRAFT') {
      this.addDomainEvent(new OrderChangeEvent(this));
    }
  }
}
