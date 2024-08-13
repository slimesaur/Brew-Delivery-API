import { Order as PrismaOrder, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Order, OrderProps } from '@/domain/enterprise/entities';
import { Amount } from '@/core/entities/amount';

export class PrismaOrderMapper {
  static toDomain(raw: PrismaOrder): Order {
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
        approvedBy: raw.approved_by
          ? new UniqueEntityID(raw.approved_by)
          : null,
        rejectedBy: raw.rejected_by
          ? new UniqueEntityID(raw.rejected_by)
          : null,
        cancelledBy: raw.cancelled_by
          ? new UniqueEntityID(raw.cancelled_by)
          : null,
        companyId: new UniqueEntityID(raw.company_id),
        latitude: raw.latitude.toNumber(),
        longitude: raw.longitude.toNumber(),
        deliveryAddress: raw.delivery_address,
        deliveryNumber: raw.delivery_number,
        deliveryPostalCode: raw.delivery_postal_code,
        deliveryComplement: raw.delivery_complement,
        deliveryInstructions: raw.delivery_instructions,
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
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(order: Order): Prisma.OrderUncheckedCreateInput {
    return {
      id: order.id.toString(),
      status: order.status,
      created_at: order.createdAt,
      updated_at: order.updatedAt,
      approved_at: order.approvedAt,
      rejected_at: order.rejectedAt,
      cancelled_at: order.cancelledAt,
      delivered_at: order.deliveredAt,
      finished_at: order.finishedAt,
      rejected_reason: order.rejectedReason,
      cancelled_reason: order.cancelledReason,
      company_id: order.companyId.toString(),
      client_id: order.clientId.toString(),
      created_by: order.createdBy.toString(),
      approved_by: order.approvedBy?.toString(),
      rejected_by: order.rejectedBy?.toString(),
      cancelled_by: order.cancelledBy?.toString(),
      latitude: order.latitude,
      longitude: order.longitude,
      delivery_address: order.deliveryAddress,
      delivery_number: order.deliveryNumber,
      delivery_postal_code: order.deliveryPostalCode,
      delivery_complement: order.deliveryComplement,
      delivery_instructions: order.deliveryInstructions,
      client_name: order.clientName,
      contact_phone: order.contactPhone,
      recipient_name: order.recipientName,
      recipient_phone: order.recipientPhone,
      recipient_document: order.recipientDocument,
      observation: order.observation,
      app_version: order.appVersion,
      delivery_fee: order.deliveryFee.integer,
      discount: order.discount.integer,
      subtotal: order.subtotal.integer,
      total: order.total.integer,
      meta: order.metadata,
    };
  }
}
