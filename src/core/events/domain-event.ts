import { UniqueEntityID } from '../entities/unique-entity-id';

export abstract class DomainEvent {
  public ocurredAt: Date;
  public json: any;
  constructor(json?: any) {
    this.ocurredAt = new Date();
    this.json = json || {};
  }

  get eventName() {
    return this.constructor.name;
  }

  abstract getEntityId(): UniqueEntityID;
  abstract isEqual(value: DomainEvent): boolean;
  abstract toJSON();

  static fromJson(_json: any): DomainEvent {
    throw new Error('fromJson need to be implemented');
  }
}
