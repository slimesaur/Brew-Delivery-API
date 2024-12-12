import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  Order,
  OrderCouponList,
  OrderEventList,
  OrderLineList,
  OrderProps,
} from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import {
  Order as PrismaOrder,
  OrderEvent as PrismaOrderEvent,
  OrderLine as PrismaOrderLine,
  OrderCoupon as PrismaOrderCoupon,
  Prisma,
} from '@prisma/client';

import { PrismaOrderCouponMapper } from './prisma-order-coupon.mapper';
import { PrismaOrderEventMapper } from './prisma-order-event.mapper';
import { PrismaOrderLineMapper } from './prisma-order-line.mapper';

export class PrismaOrderMapper {
  static toDomain(
    raw: PrismaOrder & {
      events?: PrismaOrderEvent[];
      coupons?: PrismaOrderCoupon[];
      lines?: PrismaOrderLine[];
    },
  ): Order {
    return Order.create(
      {
        status: raw.status,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
        rejectedReason: raw.rejected_reason,
        cancelledReason: raw.cancelled_reason,
        approvedAt: raw.approved_at,
        rejectedAt: raw.rejected_at,
        cancelledAt: raw.cancelled_at,
        deliveredAt: raw.delivered_at,
        finishedAt: raw.finished_at,
        clientId: new UniqueEntityID(raw.client_id),
        createdBy: new UniqueEntityID(raw.created_by),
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
        deliveryFee: new Amount({ amount: raw.delivery_fee }),
        discount: new Amount({ amount: raw.discount }),
        subtotal: new Amount({ amount: raw.subtotal }),
        total: new Amount({ amount: raw.total }),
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
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(order: Order): Prisma.OrderUncheckedCreateInput {
    const events = order.get('events');
    const coupons = order.get('coupons');
    const lines = order.get('lines');

    const prismaNestedFields: Prisma.OrderUncheckedUpdateInput = {
      events: {
        disconnect: events.getRemovedItems().map((event) => ({
          id: event.id.toString(),
        })),
        connectOrCreate: events.getNewItems().map((event) => ({
          where: { id: event.id.toString() },
          create: PrismaOrderEventMapper.toPrisma(event),
        })),
        update: events.getItems().map((event) => ({
          where: { id: event.id.toString() },
          data: PrismaOrderEventMapper.toPrisma(event),
        })),
      },
      coupons: {
        disconnect: coupons.getRemovedItems().map((coupon) => ({
          id: coupon.id.toString(),
        })),
        connectOrCreate: coupons.getNewItems().map((coupon) => ({
          where: { id: coupon.id.toString() },
          create: PrismaOrderCouponMapper.toPrisma(coupon),
        })),
        update: coupons.getItems().map((coupon) => ({
          where: { id: coupon.id.toString() },
          data: PrismaOrderCouponMapper.toPrisma(coupon),
        })),
      },
      lines: {
        delete: lines.getRemovedItems().map((line) => ({
          id: line.id.toString(),
        })),
        connectOrCreate: lines.getNewItems().map((line) => ({
          where: { id: line.id.toString() },
          create: PrismaOrderLineMapper.toPrisma(line),
        })),
        update: lines.getItems().map((line) => ({
          where: { id: line.id.toString() },
          data: PrismaOrderLineMapper.toPrisma(line),
        })),
      },
    };

    return {
      id: order.id.toString(),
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
      client_id: order.get('clientId').toString(),
      created_by: order.get('createdBy').toString(),
      approved_by: order.get('approvedBy')?.toString(),
      rejected_by: order.get('rejectedBy')?.toString(),
      cancelled_by: order.get('cancelledBy')?.toString(),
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
    };
  }
}
