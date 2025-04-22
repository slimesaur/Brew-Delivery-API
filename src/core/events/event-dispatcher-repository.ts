import { UniqueEntityID } from '../entities/unique-entity-id';
import { DomainEvent } from './domain-event';

export abstract class EventDispatcherRepository {
  abstract saveEvent(event: DomainEvent): Promise<void>;
  abstract markEventsAsReady(entityId: UniqueEntityID): Promise<void>;
  abstract fetchReadyEventsForEntity(
    entityId: UniqueEntityID,
  ): Promise<DomainEvent[]>;
  abstract markAsDispatched(entityId: UniqueEntityID): Promise<void>;
}
