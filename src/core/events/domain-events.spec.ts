import { DomainEvent } from '../events/domain-event';
import { UniqueEntityID } from '../entities/unique-entity-id';
import { AggregateRoot } from '../entities/aggregate-root';
import { DomainEvents } from '@/core/events/domain-events';
import { vi } from 'vitest';
import { EventHandler } from './event-handler';

class CustomAggregateCreated implements DomainEvent {
  public ocurredAt: Date;
  private aggregate: CustomAggregate; // eslint-disable-line

  constructor(aggregate: CustomAggregate) {
    this.aggregate = aggregate;
    this.ocurredAt = new Date();
  }

  public getAggregateId(): UniqueEntityID {
    return this.aggregate.id;
  }
}

class CustomAggregate extends AggregateRoot<{}> {
  static create() {
    const aggregate = new CustomAggregate({});

    aggregate.addDomainEvent(new CustomAggregateCreated(aggregate));

    return aggregate;
  }
}

class CustomAggregateSubscriber extends EventHandler {
  called = 0;

  setupSubscriptions(): void {
    DomainEvents.register(this.handle.bind(this), CustomAggregateCreated.name);
  }

  handle(event: CustomAggregateCreated) {
    this.called++;
  }
}

describe('domain events', () => {
  it('should be able to dispatch and listen to events', async () => {
    const callbackSpy = vi.fn();

    // Subscriber cadastrado (ouvindo o evento de "resposta criada")
    const subscriber = new CustomAggregateSubscriber();

    // Estou criando uma resposta porém SEM salvar no banco
    const aggregate = CustomAggregate.create();

    // Estou assegurando que o evento foi criado porém NÃO foi disparado
    expect(aggregate.domainEvents).toHaveLength(1);

    // Estou salvando a resposta no banco de dados e assim disparando o evento
    DomainEvents.dispatchEventsForAggregate(aggregate.id);

    // O subscriber ouve o evento e faz o que precisa ser feito com o dado
    expect(subscriber.called).toBe(1);

    expect(aggregate.domainEvents).toHaveLength(0);
  });
});
