import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { OrderEvent } from '@/domain/enterprise/entities';
import { OrderEvent as PrismaOrderEvent, Prisma } from '@prisma/client';

export class PrismaOrderEventMapper {
  static toDomain(raw: PrismaOrderEvent): OrderEvent {
    return OrderEvent.create(
      {
        orderId: new UniqueEntityID(raw.order_id),
        code: raw.code,
        name: raw.name,
        description: raw.description,
        externalId: raw.external_id || undefined,
        metadata: raw.meta as Record<string, any>,
        processed: raw.processed,
        createdAt: raw.created_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(event: OrderEvent): Prisma.OrderEventUncheckedCreateInput {
    return {
      id: event.id.toString(),
      code: event.get('code'),
      order_id: event.get('orderId').toString(),
      name: event.get('name'),
      description: event.get('description'),
      external_id: event.get('externalId'),
      meta: event.get('metadata') || {},
      processed: event.get('processed'),
      created_at: event.get('createdAt'),
    };
  }
}
