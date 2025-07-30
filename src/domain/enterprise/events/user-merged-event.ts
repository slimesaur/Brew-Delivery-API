import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { DomainEvent } from '@/core/events/domain-event';

import { User } from '../entities';

export class UserMergedEvent extends DomainEvent {
  public oldUser: User;
  public newUser: User;

  constructor(oldUser: User, newUser: User, json?: any) {
    super(json);
    this.oldUser = oldUser;
    this.newUser = newUser;
  }

  getEntityId(): UniqueEntityID {
    return this.newUser.id;
  }

  isEqual(value: UserMergedEvent) {
    if (!(value instanceof UserMergedEvent)) return false;

    return (
      this.oldUser.id.equals(value.oldUser.id) &&
      this.newUser.id.equals(value.newUser.id)
    );
  }

  toJSON() {
    return {
      oldUserId: this.oldUser.id.toString(),
      newUserId: this.newUser.id.toString(),
    };
  }
}
