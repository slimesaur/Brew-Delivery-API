import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { WatchedList } from '@/core/entities/watched-list';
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
    { domainKey: 'clientName', prismaKey: 'client_name' },
    { domainKey: 'contactPhone', prismaKey: 'contact_phone' },
    { domainKey: 'recipientName', prismaKey: 'recipient_name' },
    { domainKey: 'recipientPhone', prismaKey: 'recipient_phone' },
    { domainKey: 'recipientDocument', prismaKey: 'recipient_document' },
    { domainKey: 'observation', prismaKey: 'observation' },
    { domainKey: 'appVersion', prismaKey: 'app_version' },
    {
      domainKey: 'deliveryFee',
      prismaKey: 'delivery_fee',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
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
    const buildNestedUpdate = <T, X, Y, Z>(
      list: WatchedList<T>,
      mapper: Mapper<X, Y, Z>,
    ) => ({
      disconnect: list
        .getRemovedItems()
        .map((item: any) => ({ id: item.id.toString() })),
      connectOrCreate: list.getNewItems().map((item: any) => ({
        where: { id: item.id.toString() },
        create: this.removeOrderId(mapper.toPrisma(item)),
      })),
      update: list.getUpdatedItems().map((item: any) => ({
        where: { id: item.id.toString() },
        data: this.removeOrderId(mapper.toPrisma(item)),
      })),
    });

    const events = buildNestedUpdate(
      order.get('events'),
      new PrismaOrderEventMapper(),
    );
    const coupons = buildNestedUpdate(
      order.get('coupons'),
      new PrismaOrderCouponMapper(),
    );
    const lines = buildNestedUpdate(
      order.get('lines'),
      new PrismaOrderLineMapper(),
    );
    const payments = buildNestedUpdate(
      order.get('payments'),
      new PrismaPaymentMapper(),
    );

    return { events, coupons, lines, payments };
  }

  private toNestedFieldsCreate(
    order: Order,
  ): Pick<
    Prisma.OrderUncheckedCreateInput,
    'events' | 'lines' | 'coupons' | 'payments'
  > {
    const buildNestedCreate = <T, X, Y, Z>(
      list: WatchedList<T>,
      mapper: Mapper<X, Y, Z>,
    ) => ({
      connectOrCreate: list.getItems().map((item: any) => ({
        where: { id: item.id.toString() },
        create: this.removeOrderId(mapper.toPrisma(item)),
      })),
    });

    return {
      events: buildNestedCreate(
        order.get('events'),
        new PrismaOrderEventMapper(),
      ),
      coupons: buildNestedCreate(
        order.get('coupons'),
        new PrismaOrderCouponMapper(),
      ),
      lines: buildNestedCreate(order.get('lines'), new PrismaOrderLineMapper()),
      payments: buildNestedCreate(
        order.get('payments'),
        new PrismaPaymentMapper(),
      ),
    };
  }
}
