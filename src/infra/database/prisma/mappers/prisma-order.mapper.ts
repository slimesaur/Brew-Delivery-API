import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Order,
  OrderCouponList,
  OrderEventList,
  OrderLineList,
  OrderProps,
} from '@/domain/enterprise/entities';
import { PaymentList } from '@/domain/enterprise/entities/payment-list';
import { resolveValue } from '@/utils/resolve-value';
import {
  Order as PrismaOrder,
  OrderEvent as PrismaOrderEvent,
  OrderLine as PrismaOrderLine,
  OrderCoupon as PrismaOrderCoupon,
  Payment as PrismaPayment,
  Prisma,
} from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';
import { PrismaOrderCouponMapper } from './prisma-order-coupon.mapper';
import { PrismaOrderEventMapper } from './prisma-order-event.mapper';
import { PrismaOrderLineMapper } from './prisma-order-line.mapper';
import { PrismaPaymentMapper } from './prisma-payment.mapper';

interface RawOrder extends PrismaOrder {
  events?: PrismaOrderEvent[];
  coupons?: PrismaOrderCoupon[];
  lines?: PrismaOrderLine[];
  payments?: PrismaPayment[];
}

export class PrismaOrderMapper extends Mapper<
  Order,
  RawOrder,
  Prisma.OrderUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'displayId',
      prismaKey: 'display_id',
      defaultDomain: undefined,
    },
    { domainKey: 'status', prismaKey: 'status' },
    {
      domainKey: 'provider',
      prismaKey: 'provider',
      defaultDomain: 'BACKOFFICE',
    },
    { domainKey: 'externalId', prismaKey: 'external_id' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
    { domainKey: 'approvedAt', prismaKey: 'approved_at' },
    { domainKey: 'rejectedAt', prismaKey: 'rejected_at' },
    { domainKey: 'cancelledAt', prismaKey: 'cancelled_at' },
    { domainKey: 'deliveredAt', prismaKey: 'delivered_at' },
    { domainKey: 'finishedAt', prismaKey: 'finished_at' },
    { domainKey: 'rejectedReason', prismaKey: 'rejected_reason' },
    { domainKey: 'cancelledReason', prismaKey: 'cancelled_reason' },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'clientId',
      prismaKey: 'client_id',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
      defaultPrisma: null,
    },
    {
      domainKey: 'createdBy',
      prismaKey: 'created_by',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
      defaultPrisma: null,
    },
    {
      domainKey: 'approvedBy',
      prismaKey: 'approved_by',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
      defaultPrisma: null,
    },
    {
      domainKey: 'rejectedBy',
      prismaKey: 'rejected_by',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
      defaultPrisma: null,
    },
    {
      domainKey: 'cancelledBy',
      prismaKey: 'cancelled_by',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
      defaultPrisma: null,
    },
    {
      domainKey: 'integrationId',
      prismaKey: 'integration_id',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
      defaultPrisma: null,
    },
    {
      domainKey: 'latitude',
      prismaKey: 'latitude',
      parserDomain: (value: Prisma.Decimal) => value.toNumber(),
    },
    {
      domainKey: 'longitude',
      prismaKey: 'longitude',
      parserDomain: (value: Prisma.Decimal) => value.toNumber(),
    },
    { domainKey: 'deliveryAddress', prismaKey: 'delivery_address' },
    { domainKey: 'deliveryNumber', prismaKey: 'delivery_number' },
    { domainKey: 'deliveryPostalCode', prismaKey: 'delivery_postal_code' },
    { domainKey: 'deliveryComplement', prismaKey: 'delivery_complement' },
    { domainKey: 'deliveryNeighborhood', prismaKey: 'delivery_neighborhood' },
    { domainKey: 'deliveryCity', prismaKey: 'delivery_city' },
    { domainKey: 'deliveryState', prismaKey: 'delivery_state' },
    { domainKey: 'deliveryCountry', prismaKey: 'delivery_country' },
    { domainKey: 'deliveryInstructions', prismaKey: 'delivery_instructions' },
    { domainKey: 'deliveryId', prismaKey: 'delivery_id' },
    { domainKey: 'invoiceStatus', prismaKey: 'invoice_status' },
    { domainKey: 'invoiceId', prismaKey: 'invoice_id' },
    { domainKey: 'invoiceIssuedAt', prismaKey: 'invoice_issued_at' },
    { domainKey: 'invoiceCancelledAt', prismaKey: 'invoice_cancelled_at' },
    { domainKey: 'clientName', prismaKey: 'client_name' },
    { domainKey: 'contactPhone', prismaKey: 'contact_phone' },
    { domainKey: 'recipientName', prismaKey: 'recipient_name' },
    { domainKey: 'recipientPhone', prismaKey: 'recipient_phone' },
    { domainKey: 'recipientDocument', prismaKey: 'recipient_document' },
    { domainKey: 'observation', prismaKey: 'observation' },
    { domainKey: 'appVersion', prismaKey: 'app_version' },
    { domainKey: 'localizer', prismaKey: 'localizer' },
    {
      domainKey: 'deliveryFee',
      prismaKey: 'delivery_fee',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'deliveryType',
      prismaKey: 'delivery_type',
      defaultDomain: 'DELIVERY',
    },
    {
      domainKey: 'discount',
      prismaKey: 'discount',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'subtotal',
      prismaKey: 'subtotal',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'total',
      prismaKey: 'total',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'metadata', prismaKey: 'meta' },
  ];

  toDomain(raw: RawOrder): Order {
    const props = {} as OrderProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    const event = new PrismaOrderEventMapper();
    const coupon = new PrismaOrderCouponMapper();
    const line = new PrismaOrderLineMapper();
    const payment = new PrismaPaymentMapper();

    props.events = new OrderEventList(
      raw.events?.map((el) => event.toDomain(el)),
    );
    props.coupons = new OrderCouponList(
      raw.coupons?.map((el) => coupon.toDomain(el)),
    );
    props.lines = new OrderLineList(raw.lines?.map((el) => line.toDomain(el)));
    props.payments = new PaymentList(
      raw.payments?.map((el) => payment.toDomain(el)),
    );

    return Order.create(props, new UniqueEntityID(raw.id));
  }

  toPrisma(order: Order, isUpdate = false): Prisma.OrderUncheckedCreateInput {
    const prismaData = super.toPrisma(
      order,
    ) as Prisma.OrderUncheckedCreateInput;

    const nestedFields = isUpdate
      ? this.toNestedFieldsUpdate(order)
      : this.toNestedFieldsCreate(order);

    return {
      ...prismaData,
      ...nestedFields,
    };
  }

  private removeOrderId(obj: any) {
    delete obj.order_id;

    return obj;
  }

  private toNestedFieldsUpdate(
    order: Order,
  ): Pick<
    Prisma.OrderUncheckedUpdateInput,
    'events' | 'lines' | 'coupons' | 'payments'
  > {
    const couponMapper = new PrismaOrderCouponMapper();
    const eventMapper = new PrismaOrderEventMapper();
    const lineMapper = new PrismaOrderLineMapper();
    const paymentMapper = new PrismaPaymentMapper();

    const values: Pick<
      Prisma.OrderUncheckedUpdateInput,
      'events' | 'lines' | 'coupons' | 'payments'
    > = {
      events: {
        disconnect: order
          .get('events')
          .getRemovedItems()
          .map((event) => ({
            id: event.id.toString(),
          })),
        connectOrCreate: order
          .get('events')
          .getNewItems()
          .map((event) => ({
            where: { id: event.id.toString() },
            create: this.removeOrderId(eventMapper.toPrisma(event)),
          })),
        update: order
          .get('events')
          .getUpdatedItems()
          .map((event) => ({
            where: { id: event.id.toString() },
            data: this.removeOrderId(eventMapper.toPrisma(event)),
          })),
      },
      coupons: {
        disconnect: order
          .get('coupons')
          .getRemovedItems()
          .map((coupon) => ({
            id: coupon.id.toString(),
          })),
        connectOrCreate: order
          .get('coupons')
          .getNewItems()
          .map((coupon) => ({
            where: { id: coupon.id.toString() },
            create: this.removeOrderId(couponMapper.toPrisma(coupon)),
          })),
        update: order
          .get('coupons')
          .getUpdatedItems()
          .map((coupon) => ({
            where: { id: coupon.id.toString() },
            data: this.removeOrderId(couponMapper.toPrisma(coupon)),
          })),
      },
      lines: {
        delete: order
          .get('lines')
          .getRemovedItems()
          .map((line) => ({
            id: line.id.toString(),
          })),
        connectOrCreate: order
          .get('lines')
          .getNewItems()
          .map((line) => ({
            where: { id: line.id.toString() },
            create: this.removeOrderId(lineMapper.toPrisma(line)),
          })),
        update: order
          .get('lines')
          .getUpdatedItems()
          .map((line) => ({
            where: { id: line.id.toString() },
            data: this.removeOrderId(lineMapper.toPrisma(line)),
          })),
      },
      payments: {
        delete: order
          .get('payments')
          .getRemovedItems()
          .map((payment) => ({
            id: payment.id.toString(),
          })),
        connectOrCreate: order
          .get('payments')
          .getNewItems()
          .map((payment) => ({
            where: { id: payment.id.toString() },
            create: this.removeOrderId(paymentMapper.toPrisma(payment)),
          })),
        update: order
          .get('payments')
          .getUpdatedItems()
          .map((payment) => ({
            where: { id: payment.id.toString() },
            data: this.removeOrderId(paymentMapper.toPrisma(payment)),
          })),
      },
    };

    Object.keys(values).map((key) => {
      if (values[key]) {
        if (!values[key]?.disconnect?.length) delete values[key].disconnect;
        if (!values[key]?.udpate?.length) delete values[key].udpate;
        if (!values[key]?.connectOrCreate?.length)
          delete values[key].connectOrCreate;
      }
    });

    return values;
  }

  private toNestedFieldsCreate(
    order: Order,
  ): Pick<
    Prisma.OrderUncheckedCreateInput,
    'events' | 'lines' | 'coupons' | 'payments'
  > {
    const couponMapper = new PrismaOrderCouponMapper();
    const eventMapper = new PrismaOrderEventMapper();
    const lineMapper = new PrismaOrderLineMapper();
    const paymentMapper = new PrismaPaymentMapper();

    return {
      events: {
        connectOrCreate: order
          .get('events')
          .getItems()
          .map((event) => ({
            where: { id: event.id.toString() },
            create: this.removeOrderId(eventMapper.toPrisma(event)),
          })),
      },
      coupons: {
        connectOrCreate: order
          .get('coupons')
          .getItems()
          .map((coupon) => ({
            where: { id: coupon.id.toString() },
            create: this.removeOrderId(couponMapper.toPrisma(coupon)),
          })),
      },
      lines: {
        connectOrCreate: order
          .get('lines')
          .getItems()
          .map((line) => ({
            where: { id: line.id.toString() },
            create: this.removeOrderId(lineMapper.toPrisma(line)),
          })),
      },
      payments: {
        connectOrCreate: order
          .get('payments')
          .getItems()
          .map((payment) => ({
            where: { id: payment.id.toString() },
            create: this.removeOrderId(paymentMapper.toPrisma(payment)),
          })),
      },
    };
  }
}
