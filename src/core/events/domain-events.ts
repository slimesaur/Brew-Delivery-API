import { Entity } from '../entities/entity';
import { UniqueEntityID } from '../entities/unique-entity-id';
import { DomainEvent } from './domain-event';

type DomainEventCallback = (event: {}) => void;

export class DomainEvents {
  private static handlersMap: Record<string, DomainEventCallback[]> = {};
  private static markedEntities: Map<string, Entity<{}>> = new Map();

  public static shouldRun = true;

  public static markEntityForDispatch(entity: Entity<{}>) {
    const entityFound = !!this.findMarkedEntityByID(entity.id);

    if (!entityFound) {
      this.markedEntities.set(entity.id.toString(), entity);
    }
  }

  private static dispatchEntityEvents(entity: Entity<{}>) {
    entity.domainEvents.forEach((event: DomainEvent) => this.dispatch(event));
  }

  private static removeEntityFromMarkedDispatchList(entity: Entity<{}>) {
    this.markedEntities.delete(entity.id.toString());
  }

  private static findMarkedEntityByID(
    id: UniqueEntityID,
  ): Entity<{}> | undefined {
    return this.markedEntities.get(id.toString());
  }

  public static dispatchEventsForEntity(id: UniqueEntityID) {
    const entity = this.findMarkedEntityByID(id);

    if (entity) {
      this.dispatchEntityEvents(entity);
      entity.clearEvents();
      this.removeEntityFromMarkedDispatchList(entity);
    }
  }

  public static register(
    callback: DomainEventCallback,
    eventClassName: string,
  ) {
    const wasEventRegisteredBefore = eventClassName in this.handlersMap;

    if (!wasEventRegisteredBefore) {
      this.handlersMap[eventClassName] = [];
    }

    this.handlersMap[eventClassName].push(callback);
  }

  public static clearHandlers() {
    this.handlersMap = {};
  }

  public static clearMarkedEntitys() {
    this.markedEntities.clear();
  }

  private static dispatch(event: DomainEvent) {
    const eventClassName: string = event.constructor.name;

    const isEventRegistered = eventClassName in this.handlersMap;

    if (!this.shouldRun) {
      return;
    }

    if (isEventRegistered) {
      const handlers = this.handlersMap[eventClassName];

      for (const handler of handlers) {
        handler(event);
      }
    }
  }
}
