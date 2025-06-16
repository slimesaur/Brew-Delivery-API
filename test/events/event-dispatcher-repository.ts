import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { DomainEvent } from '@/core/events/domain-event';
import { EventDispatcherRepository } from '@/core/events/event-dispatcher-repository';

export class InMemoryEventDispatcherRepository
  implements EventDispatcherRepository
{
  private events: DomainEvent[] = [];

  async saveEvent(event: DomainEvent): Promise<void> {
    this.events.push(event);
  }

  async markEventsAsReady(entityId: UniqueEntityID): Promise<void> {
    this.events.forEach((event) => {
      if (event.getEntityId().equals(entityId) && event.status === 'draft')
        event.status = 'ready';
    });
  }

  async fetchReadyEventsForEntity(
    entityId: UniqueEntityID,
  ): Promise<DomainEvent[]> {
    return this.events
      .filter(
        (event) =>
          event.getEntityId().equals(entityId) && event.status === 'ready',
      )
      .sort((a, b) => a.ocurredAt.getTime() - b.ocurredAt.getTime());
  }

  async markAsDispatched(entityId: UniqueEntityID): Promise<void> {
    this.events = this.events.filter(
      (event) =>
        !(event.getEntityId().equals(entityId) && event.status === 'ready'),
    );
  }
}
