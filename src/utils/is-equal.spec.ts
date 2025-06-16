import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';
import { WatchedList } from '@/core/entities/watched-list';
import { isEqual } from '@/utils/is-equal';

class TestEntity extends Entity<{ name: string }> {
  static create(props: { name: string }, id?: UniqueEntityID) {
    return new TestEntity(props, id);
  }

  toJSON() {
    return { id: this.id.toString(), ...this.props };
  }
}

class TestValueObject extends ValueObject<{ value: number }> {
  static create(props: { value: number }) {
    return new TestValueObject(props);
  }

  toJSON() {
    return { value: this.props.value };
  }
}

class TestWatchedList extends WatchedList<string> {
  compareItems(a: string, b: string): boolean {
    return a === b;
  }

  toJSON() {
    return this.currentItems;
  }
}

describe('isEqual', () => {
  it('should compare primitives', () => {
    expect(isEqual(1, 1)).toBe(true);
    expect(isEqual('abc', 'abc')).toBe(true);
    expect(isEqual(true, true)).toBe(true);
    expect(isEqual(1, 2)).toBe(false);
  });

  it('should compare UniqueEntityID by value', () => {
    const id1 = new UniqueEntityID('123');
    const id2 = new UniqueEntityID('123');
    const id3 = new UniqueEntityID('456');

    expect(isEqual(id1, id2)).toBe(true);
    expect(isEqual(id1, id3)).toBe(false);
  });

  it('should compare Entity by JSON', () => {
    const entity1 = TestEntity.create(
      { name: 'EntityA' },
      new UniqueEntityID('1'),
    );
    const entity2 = TestEntity.create(
      { name: 'EntityA' },
      new UniqueEntityID('1'),
    );
    const entity3 = TestEntity.create(
      { name: 'EntityB' },
      new UniqueEntityID('1'),
    );
    const entity4 = TestEntity.create(
      { name: 'EntityA' },
      new UniqueEntityID('2'),
    );

    expect(isEqual(entity1, entity2)).toBe(true);
    expect(isEqual(entity1, entity3)).toBe(false);
    expect(isEqual(entity1, entity4)).toBe(false);
  });

  it('should compare WatchedList by JSON', () => {
    const list1 = new TestWatchedList(['a', 'b']);
    const list2 = new TestWatchedList(['a', 'b']);
    const list3 = new TestWatchedList(['a', 'b', 'c']);
    const list4 = new TestWatchedList(['b', 'a']); // Ordem diferente

    expect(isEqual(list1, list2)).toBe(true);
    expect(isEqual(list1, list3)).toBe(false);
    expect(isEqual(list1, list4)).toBe(false); // Ordem conta no JSON.stringify
  });

  it('should compare ValueObject by JSON', () => {
    const vo1 = TestValueObject.create({ value: 10 });
    const vo2 = TestValueObject.create({ value: 10 });
    const vo3 = TestValueObject.create({ value: 20 });

    expect(isEqual(vo1, vo2)).toBe(true);
    expect(isEqual(vo1, vo3)).toBe(false);
  });

  it('should compare Amount by float', () => {
    const amount1 = new Amount({ amount: 10.5 });
    const amount2 = new Amount({ amount: 10.5 });
    const amount3 = new Amount({ amount: 15 });

    expect(isEqual(amount1, amount2)).toBe(true);
    expect(isEqual(amount1, amount3)).toBe(false);
  });

  it('should compare arrays of primitives', () => {
    expect(isEqual([1, 2, 3], [1, 2, 3])).toBe(true);
    expect(isEqual([1, 2, 3], [1, 3, 2])).toBe(false);
    expect(isEqual([1, 2, 3], [1, 2])).toBe(false);
  });

  it('should compare arrays of entities', () => {
    const entity1 = TestEntity.create({ name: 'A' }, new UniqueEntityID('1'));
    const entity2 = TestEntity.create({ name: 'A' }, new UniqueEntityID('1'));
    const entity3 = TestEntity.create({ name: 'B' }, new UniqueEntityID('2'));

    expect(isEqual([entity1], [entity2])).toBe(true);
    expect(isEqual([entity1], [entity3])).toBe(false);
  });

  it('should return false for mismatched types', () => {
    expect(isEqual(1, '1')).toBe(false);
    expect(isEqual([], {})).toBe(false);
    expect(isEqual(new Amount({ amount: 10 }), 10)).toBe(false);
  });
});
