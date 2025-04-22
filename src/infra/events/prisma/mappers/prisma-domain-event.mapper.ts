import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { DomainEvent, DomainEventStatus } from '@/core/events/domain-event';
import * as Events from '@/domain/enterprise/events';
import { Event, Prisma } from '@prisma/client';

type DomainEventConstructor = {
  eventName: string;
  fromJson: (json: any) => DomainEvent;
};

const Mapper: Record<string, DomainEventConstructor> = Object.values(
  Events,
).reduce((acc, event) => {
  acc[event.name] = event;

  return acc;
}, {});

export class PrismaDomainEventMapper {
  static toDomain(raw: Event): DomainEvent {
    const Event = Mapper[raw.event_name];

    const event = Event.fromJson(raw.json);
    event.id = new UniqueEntityID(raw.id);
    event.expiresAt = raw.expires_at;
    event.ocurredAt = raw.ocurred_at;
    event.status = raw.status as DomainEventStatus;
    event.json = raw.json;

    return event;
  }

  static toPrisma(event: DomainEvent): Prisma.EventUncheckedCreateInput {
    return {
      id: event.id.toString(),
      entity_id: event.getEntityId().toString(),
      event_name: event.eventName,
      expires_at: event.expiresAt,
      ocurred_at: event.ocurredAt,
      status: event.status,
      json: event.toJSON() as Prisma.InputJsonValue,
    };
  }
}
