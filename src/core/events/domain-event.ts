import { UniqueEntityID } from '../entities/unique-entity-id';

export abstract class DomainEvent {
  abstract ocurredAt: Date;
  abstract getEntityId(): UniqueEntityID;
  abstract isEqual(value: DomainEvent): boolean;
}
