import { UniqueEntityID } from '../entities/unique-entity-id';
import { DomainEvent } from './domain-event';
import { EventDispatcherRepository } from './event-dispatcher-repository';

type DomainEventCallback = (event: {}) => void;

export class DomainEvents {
  private static handlersMap: Record<string, DomainEventCallback[]> = {};
  private static eventRepo: EventDispatcherRepository;
  public static shouldRun = true;

  public static configureRepository(repo: EventDispatcherRepository) {
    this.eventRepo = repo;
  }

  public static async registerEvent(event: DomainEvent): Promise<void> {
    if (!this.shouldRun || !this.eventRepo) return;

    await this.eventRepo.saveEvent(event);
  }

  public static async dispatchEventsForEntity(
    id: UniqueEntityID,
  ): Promise<void> {
    if (!this.shouldRun || !this.eventRepo) return;

    await this.eventRepo.markEventsAsReady(id);

    const events = await this.eventRepo.fetchReadyEventsForEntity(id);

    await Promise.all(events.map((event) => this.dispatch(event)));

    await this.eventRepo.markAsDispatched(id);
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

  private static dispatch(event: DomainEvent) {
    const eventName = event.eventName;

    const isEventRegistered = eventName in this.handlersMap;

    if (!this.shouldRun) {
      return;
    }

    if (isEventRegistered) {
      const handlers = this.handlersMap[eventName];

      for (const handler of handlers) {
        handler(event);
      }
    }
  }
}
