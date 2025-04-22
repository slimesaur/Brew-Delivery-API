import { UniqueEntityID } from '../entities/unique-entity-id';

export type DomainEventStatus =
  | 'draft'
  | 'ready'
  | 'published'
  | 'failed'
  | 'expired';

export abstract class DomainEvent {
  public id: UniqueEntityID;
  public json: any;
  public ocurredAt: Date;
  public expiresAt: Date;
  public status: DomainEventStatus;

  constructor(json?: any, status?: DomainEventStatus) {
    this.json = json || {};
    this.id = new UniqueEntityID();
    this.ocurredAt = new Date();
    this.expiresAt = new Date(Date.now() + 5 * 60 * 1000);
    this.status = status || 'draft';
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
