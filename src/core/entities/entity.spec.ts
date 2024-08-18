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
}

class TestEntity2 extends TestEntity {
  set updatedAt(value: Date) {
    this.props.updatedAt = value;
  }
}

describe('entity', () => {
  it('should be able to create an entity', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(entity).toBeInstanceOf(TestEntity);
  });

  it('should be able to get a property', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(entity.get('name')).toBe('test');
  });

  it('should throw an error when trying to get a property that is not readable', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    expect(() => entity.get('document')).toThrowError();
  });

  it('should be able to update a property without setter', () => {
    const entity = new TestEntity({ name: 'test', age: 20, document: '123' });

    entity.update({ name: 'new test' });

    expect(entity.get('name')).toBe('new test');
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
});
