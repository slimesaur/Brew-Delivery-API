import { Amount } from './amount';
import { Entity } from './entity';
import { UniqueEntityID } from './unique-entity-id';

class TestEntity extends Entity<{
  name: string;
  age: number;
  document: string;
  updatedAt?: Date;
}> {
  protected READABLE_PROPS: Array<'name' | 'age'> = ['name', 'age'];
  protected UPDATEABLE_PROPS: Array<'name' | 'age'> = ['name', 'age'];

  constructor(
    props: { name: string; age: number; document: string },
    _id?: UniqueEntityID,
  ) {
    super(props, _id);
  }

  set age(value: number) {
    this.props.age = value;
  }

  get name() {
    return `Custom: ${this.props.name}`;
  }
}

class TestEntity2 extends TestEntity {
  set updatedAt(value: Date) {
    this.props.updatedAt = value;
  }
}

class EntityWithSerializableProps extends Entity<{
  paymentId: UniqueEntityID;
  createdAt: Date;
  total: Amount;
}> {
  constructor(
    props: { paymentId: UniqueEntityID; createdAt: Date; total: Amount },
    _id?: UniqueEntityID,
  ) {
    super(props, _id);
  }
}

describe('entity', () => {
  it('should be able to create an entity', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(entity).toBeInstanceOf(TestEntity);
  });

  it('should be able to get a property with custom getter', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(entity.get('name')).toBe('Custom: test');
  });

  it('should be able to get a property without custom getter', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(entity.get('age')).toBe(20);
  });

  it('should throw an error when trying to get a property that is not readable', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(() => entity.get('document')).toThrowError();
  });

  it('should be able to update a property without setter', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    entity.update({ name: 'new test' });

    expect(entity.get('name')).toBe('Custom: new test');
  });

  it('should be able to update a property with setter', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    entity.update({ age: 21 });

    expect(entity.get('age')).toBe(21);
  });

  it('should not be able to update a property that is not updateable', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    entity.update({ document: '21' });

    expect(entity.props.document).toBe('123');
  });

  it('should update the updatedAt property when updating a property', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    entity.update({ name: 'new test' });

    expect(entity.props.name).toBe('new test');
    expect(entity.props.updatedAt).toBeInstanceOf(Date);
  });

  it('should be able update the updatedAt property with setter', () => {
    const entity = new TestEntity2({ name: 'test', age: 20, document: '123' });

    entity.update({ name: 'new test' });

    expect(entity.props.name).toBe('new test');
    expect(entity.props.updatedAt).toBeInstanceOf(Date);
  });

  it('should be able to compare two entities', () => {
    const entity1 = new TestEntity({ name: 'test', age: 20, document: '123' });
    const entity2 = new TestEntity(
      { name: 'test', age: 20, document: '123' },
      entity1.id,
    );

    expect(entity1.equals(entity2)).toBe(true);
  });

  it('should be able to compare two different entities', () => {
    const entity1 = new TestEntity({ name: 'test', age: 20, document: '123' });
    const entity2 = new TestEntity({ name: 'test', age: 21, document: '123' });

    expect(entity1.equals(entity2)).toBe(false);
  });

  it('should be able to compare null entities', () => {
    const entity1 = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(entity1.equals(null as unknown as TestEntity)).toBe(false);
  });

  it('should serialize entity with UniqueEntityID, Date and custom value object (Amount)', () => {
    const id = new UniqueEntityID('mock-id-123');
    const createdAt = new Date('2024-01-01T12:00:00Z');
    const total = new Amount({ amount: 100.5 });

    const entity = new EntityWithSerializableProps({
      paymentId: id,
      createdAt,
      total,
    });

    const json = entity.toJSON();

    expect(json).toEqual({
      id: entity.id.toString(),
      paymentId: 'mock-id-123',
      createdAt: createdAt.toISOString(),
      total: 100.5,
    });
  });

  it('should return empty array when no properties have changed', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(entity.getChangedFields()).toEqual([]);
  });

  it('should return changed fields after an update', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    entity.update({ name: 'new name', age: 21 });

    const changedFields = entity.getChangedFields();

    expect(changedFields).toContain('name');
    expect(changedFields).toContain('age');
    expect(changedFields.length).toBe(3); // updatedAt
  });

  it('should return only the specific changed field', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    entity.update({ age: 21 });

    expect(entity.getChangedFields()).toEqual(['age', 'updatedAt']);
  });

  it('should detect manual changes even on non-updateable fields', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    entity.props.document = '999';

    expect(entity.getChangedFields()).toContain('document');
  });
});
