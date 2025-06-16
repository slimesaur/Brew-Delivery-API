import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';
import { WatchedList } from '@/core/entities/watched-list';

export function isEqual(a: any, b: any): boolean {
  if (a instanceof UniqueEntityID && b instanceof UniqueEntityID) {
    return a.equals(b);
  }

  if (a instanceof Entity && b instanceof Entity) {
    return JSON.stringify(a.toJSON()) === JSON.stringify(b.toJSON());
  }

  if (a instanceof WatchedList && b instanceof WatchedList) {
    return JSON.stringify(a.toJSON()) === JSON.stringify(b.toJSON());
  }

  if (a instanceof ValueObject && b instanceof ValueObject) {
    return JSON.stringify(a.toJSON()) === JSON.stringify(b.toJSON());
  }

  if (a instanceof Amount && b instanceof Amount) {
    return a.float === b.float;
  }

  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;

    return a.every((element, index) => isEqual(element, b[index]));
  }

  if (typeof a !== typeof b) return false;

  return a === b;
}
