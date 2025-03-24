import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Order,
  OrderCouponList,
  OrderEventList,
  OrderLineList,
  OrderProps,
  OrderProvider,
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

import { PrismaOrderCouponMapper } from './prisma-order-coupon.mapper';
import { PrismaOrderEventMapper } from './prisma-order-event.mapper';
import { PrismaOrderLineMapper } from './prisma-order-line.mapper';
import { PrismaPaymentMapper } from './prisma-payment.mapper';

export class PrismaOrderMapper {
  static toDomain(
    raw: PrismaOrder & {
      events?: PrismaOrderEvent[];
      coupons?: PrismaOrderCoupon[];
      lines?: PrismaOrderLine[];
      payments?: PrismaPayment[];
    },
  ): Order {
    return Order.create(
      {
        displayId: raw.display_id || undefined,
        status: raw.status,
        provider: (raw.provider || 'BACKOFFICE') as OrderProvider,
        externalId: raw.external_id || undefined,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
        rejectedReason: raw.rejected_reason,
        cancelledReason: raw.cancelled_reason,
        approvedAt: raw.approved_at,
        rejectedAt: raw.rejected_at,
        cancelledAt: raw.cancelled_at,
        deliveredAt: raw.delivered_at,
        finishedAt: raw.finished_at,
        clientId: resolveValue(
          raw.client_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        createdBy: resolveValue(
          raw.created_by,
          null,
          (value) => new UniqueEntityID(value),
        ),
        approvedBy: resolveValue(
          raw.approved_by,
          null,
          (value) => new UniqueEntityID(value),
        ),
        rejectedBy: resolveValue(
          raw.rejected_by,
          null,
          (value) => new UniqueEntityID(value),
        ),
        cancelledBy: resolveValue(
          raw.cancelled_by,
          null,
          (value) => new UniqueEntityID(value),
        ),
        companyId: new UniqueEntityID(raw.company_id),
        latitude: raw.latitude.toNumber(),
        longitude: raw.longitude.toNumber(),
        deliveryAddress: raw.delivery_address,
        deliveryNumber: raw.delivery_number,
        deliveryPostalCode: raw.delivery_postal_code,
        deliveryComplement: raw.delivery_complement,
        deliveryNeighborhood: raw.delivery_neighborhood,
        deliveryCity: raw.delivery_city,
        deliveryState: raw.delivery_state,
        deliveryCountry: raw.delivery_country,
        deliveryInstructions: raw.delivery_instructions,
        deliveryId: raw.delivery_id,
        clientName: raw.client_name,
        contactPhone: raw.contact_phone,
        recipientName: raw.recipient_name,
        recipientPhone: raw.recipient_phone,
        recipientDocument: raw.recipient_document,
        observation: raw.observation,
        appVersion: raw.app_version,
        deliveryFee: new Amount({ amount: raw.delivery_fee, isInteger: true }),
        discount: new Amount({ amount: raw.discount, isInteger: true }),
        subtotal: new Amount({ amount: raw.subtotal, isInteger: true }),
        total: new Amount({ amount: raw.total, isInteger: true }),
        metadata: raw.meta as OrderProps['metadata'],
        events: new OrderEventList(
          raw.events?.map(PrismaOrderEventMapper.toDomain),
        ),
        coupons: new OrderCouponList(
          raw.coupons?.map(PrismaOrderCouponMapper.toDomain),
        ),
        lines: new OrderLineList(
          raw.lines?.map(PrismaOrderLineMapper.toDomain),
        ),
        payments: new PaymentList(
          raw?.payments?.map(PrismaPaymentMapper.toDomain),
        ),
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(
    order: Order,
    isCreate = false,
  ): Prisma.OrderUncheckedCreateInput {
    const prismaNestedFields = isCreate
      ? this.toNestedFieldsCreate(order)
      : this.toNestedFieldsUpdate(order);

    return {
      id: order.id.toString(),
      display_id: order.get('displayId'),
      external_id: order.get('externalId'),
      provider: order.get('provider'),
      status: order.get('status'),
      created_at: order.get('createdAt'),
      updated_at: order.get('updatedAt'),
      approved_at: order.get('approvedAt'),
      rejected_at: order.get('rejectedAt'),
      cancelled_at: order.get('cancelledAt'),
      delivered_at: order.get('deliveredAt'),
      finished_at: order.get('finishedAt'),
      rejected_reason: order.get('rejectedReason'),
      cancelled_reason: order.get('cancelledReason'),
      company_id: order.get('companyId').toString(),
      client_id: order.get('clientId')?.toString() || null,
      created_by: order.get('createdBy')?.toString() || null,
      approved_by: order.get('approvedBy')?.toString() || null,
      rejected_by: order.get('rejectedBy')?.toString() || null,
      cancelled_by: order.get('cancelledBy')?.toString() || null,
      latitude: order.get('latitude'),
      longitude: order.get('longitude'),
      delivery_address: order.get('deliveryAddress'),
      delivery_number: order.get('deliveryNumber'),
      delivery_postal_code: order.get('deliveryPostalCode'),
      delivery_complement: order.get('deliveryComplement'),
      delivery_instructions: order.get('deliveryInstructions'),
      delivery_neighborhood: order.get('deliveryNeighborhood'),
      delivery_city: order.get('deliveryCity'),
      delivery_state: order.get('deliveryState'),
      delivery_country: order.get('deliveryCountry'),
      delivery_id: order.get('deliveryId'),
      client_name: order.get('clientName'),
      contact_phone: order.get('contactPhone'),
      recipient_name: order.get('recipientName'),
      recipient_phone: order.get('recipientPhone'),
      recipient_document: order.get('recipientDocument'),
      observation: order.get('observation'),
      app_version: order.get('appVersion'),
      delivery_fee: order.get('deliveryFee').integer,
      discount: order.get('discount').integer,
      subtotal: order.get('subtotal').integer,
      total: order.get('total').integer,
      meta: order.get('metadata'),
      events: prismaNestedFields.events,
      coupons: prismaNestedFields.coupons,
      lines: prismaNestedFields.lines,
      payments: prismaNestedFields.payments,
    };
  }

  static removeOrderId(obj: any) {
    delete obj.order_id;

    return obj;
  }

  static toNestedFieldsUpdate(
    order: Order,
  ): Pick<
    Prisma.OrderUncheckedUpdateInput,
    'events' | 'lines' | 'coupons' | 'payments'
  > {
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
            create: this.removeOrderId(PrismaOrderEventMapper.toPrisma(event)),
          })),
        update: order
          .get('events')
          .getUpdatedItems()
          .map((event) => ({
            where: { id: event.id.toString() },
            data: this.removeOrderId(PrismaOrderEventMapper.toPrisma(event)),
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
            create: this.removeOrderId(
              PrismaOrderCouponMapper.toPrisma(coupon),
            ),
          })),
        update: order
          .get('coupons')
          .getUpdatedItems()
          .map((coupon) => ({
            where: { id: coupon.id.toString() },
            data: this.removeOrderId(PrismaOrderCouponMapper.toPrisma(coupon)),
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
            create: this.removeOrderId(PrismaOrderLineMapper.toPrisma(line)),
          })),
        update: order
          .get('lines')
          .getUpdatedItems()
          .map((line) => ({
            where: { id: line.id.toString() },
            data: this.removeOrderId(PrismaOrderLineMapper.toPrisma(line)),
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
            create: this.removeOrderId(PrismaPaymentMapper.toPrisma(payment)),
          })),
        update: order
          .get('payments')
          .getUpdatedItems()
          .map((payment) => ({
            where: { id: payment.id.toString() },
            data: this.removeOrderId(PrismaPaymentMapper.toPrisma(payment)),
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

  static toNestedFieldsCreate(
    order: Order,
  ): Pick<
    Prisma.OrderUncheckedCreateInput,
    'events' | 'lines' | 'coupons' | 'payments'
  > {
    return {
      events: {
        connectOrCreate: order
          .get('events')
          .getItems()
          .map((event) => ({
            where: { id: event.id.toString() },
            create: this.removeOrderId(PrismaOrderEventMapper.toPrisma(event)),
          })),
      },
      coupons: {
        connectOrCreate: order
          .get('coupons')
          .getItems()
          .map((coupon) => ({
            where: { id: coupon.id.toString() },
            create: this.removeOrderId(
              PrismaOrderCouponMapper.toPrisma(coupon),
            ),
          })),
      },
      lines: {
        connectOrCreate: order
          .get('lines')
          .getItems()
          .map((line) => ({
            where: { id: line.id.toString() },
            create: this.removeOrderId(PrismaOrderLineMapper.toPrisma(line)),
          })),
      },
      payments: {
        connectOrCreate: order
          .get('payments')
          .getItems()
          .map((payment) => ({
            where: { id: payment.id.toString() },
            create: this.removeOrderId(PrismaPaymentMapper.toPrisma(payment)),
          })),
      },
    };
  }
}
