import { DomainEvents } from '@/core/events/domain-events';
import { InMemoryEventDispatcherRepository } from 'test/events/event-dispatcher-repository';

import { Entity } from '../entities/entity';
import { UniqueEntityID } from '../entities/unique-entity-id';
import { DomainEvent } from '../events/domain-event';
import { EventHandler } from './event-handler';

class CustomCreated extends DomainEvent {
  public ocurredAt: Date;
  private aggregate: Custom;

  constructor(aggregate: Custom) {
    super();

    this.aggregate = aggregate;
    this.ocurredAt = new Date();
  }

  public getEntityId(): UniqueEntityID {
    return this.aggregate.id;
  }

  public isEqual(): boolean {
    return false;
  }

  public toJSON() {
    return this.aggregate;
  }

  static fromJSON(json: any): CustomCreated {
    const aggregate = Custom.fromJSON(json.id);

    return new CustomCreated(aggregate);
  }
}

class Custom extends Entity<{}> {
  static create() {
    const aggregate = new Custom({});

    aggregate.addDomainEvent(new CustomCreated(aggregate));

    return aggregate;
  }

  static fromJSON(json: any) {
    return new Custom({}, new UniqueEntityID(json.id));
  }
}

class CustomSubscriber extends EventHandler {
  called = 0;

  setupSubscriptions(): void {
    DomainEvents.register(this.handle.bind(this), CustomCreated.name);
  }

  handle(_event: CustomCreated) {
    this.called++;
  }
}

describe('domain events', () => {
  beforeEach(() => {
    DomainEvents.configureRepository(new InMemoryEventDispatcherRepository());
    DomainEvents.clearHandlers();
  });

  it('should be able to dispatch and listen to events', async () => {
    // Subscriber cadastrado (ouvindo o evento de "resposta criada")
    const subscriber = new CustomSubscriber();

    // Estou criando uma resposta porém SEM salvar no banco
    const aggregate = Custom.create();

    // Estou assegurando que o evento foi criado porém NÃO foi disparado
    expect(aggregate.domainEvents).toHaveLength(1);

    // Estou salvando a resposta no banco de dados e assim disparando o evento
    await DomainEvents.dispatchEventsForEntity(aggregate.id);

    // O subscriber ouve o evento e faz o que precisa ser feito com o dado
    expect(subscriber.called).toBe(1);

    // O evento deve ser limpo da listagem de eventos pendentes
    const domainEvents = await DomainEvents[
      'eventRepo'
    ].fetchReadyEventsForEntity(aggregate.id);

    expect(domainEvents).toHaveLength(0);
  });

  it('should be able to dispatch and listen to events from JSON', async () => {
    const subscriber = new CustomSubscriber();

    // Simula um JSON recuperado do banco ou fila
    const rawEventPayload = {
      id: 'custom-id-123',
    };

    // Recria o evento a partir do JSON (simulando um reprocessamento)
    const event = CustomCreated.fromJSON(rawEventPayload);

    // Dispara o evento diretamente
    DomainEvents['dispatch'](event); // acessa método privado para simular execução direta

    // Valida se o subscriber reagiu
    expect(subscriber.called).toBe(1);
  });
});
