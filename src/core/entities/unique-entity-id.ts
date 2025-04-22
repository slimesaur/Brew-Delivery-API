import { randomUUID } from 'node:crypto';

export class UniqueEntityID {
  private value: string;

  toString() {
    return this.value;
  }

  toValue() {
    return this.value;
  }

  toJSON() {
    return this.toString();
  }

  constructor(value?: string) {
    this.value = value ?? randomUUID();
  }

  public equals(id: UniqueEntityID | undefined | null) {
    if (id instanceof UniqueEntityID) {
      return id.toValue() === this.value;
    }

    if (id === null && this.value === null) {
      return true;
    }

    if (typeof id === 'undefined' && typeof this.value === 'undefined') {
      return true;
    }

    return false;
  }
}
