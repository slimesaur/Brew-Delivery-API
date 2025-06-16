import { Amount } from '@/core/entities/amount';
import { Entity } from '@/core/entities/entity';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ValueObject } from '@/core/entities/value-object';

import { Mapper, FieldMapping } from './mapper';

interface TestEntityProps {
  name: string;
  price: Amount;
  userId: UniqueEntityID;
  updatedAt: Date;
}

class TestEntity extends Entity<TestEntityProps> {
  static create(props: TestEntityProps, id?: UniqueEntityID) {
    return new TestEntity(props, id);
  }

  get total(): number {
    return this.props.price.float;
  }
}

class TestValueObject extends ValueObject<{ value: string }> {
  static create(props: { value: string }) {
    return new TestValueObject(props);
  }
}

class TestEntityMapper extends Mapper<TestEntity, any, any> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    {
      domainKey: 'price',
      prismaKey: 'price',
      parserDomain: (value) =>
        new Amount({ amount: value ?? 0, isInteger: true }),
      parserPrisma: (value) =>
        value instanceof Amount ? value.integer : value,
    },
    {
      domainKey: 'userId',
      prismaKey: 'user_id',
      parserPrisma: (value) => value.toString(),
    },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
  ];

  toDomain(raw: any): TestEntity {
    const props = {} as TestEntityProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return TestEntity.create(props, new UniqueEntityID(raw.id));
  }
}

class TestValueObjectMapper extends Mapper<TestValueObject, any, any> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'value', prismaKey: 'value' },
  ];

  toDomain(raw: any): TestValueObject {
    return TestValueObject.create({ value: raw.value });
  }
}

describe('Mapper', () => {
  it('should map Entity to Prisma object correctly', () => {
    const entity = TestEntity.create({
      name: 'Test Name',
      price: new Amount({ amount: 5 }),
      userId: new UniqueEntityID('user-123'),
      updatedAt: new Date(),
    });

    const mapper = new TestEntityMapper();
    const prismaData = mapper.toPrisma(entity);

    expect(prismaData).toEqual({
      id: entity.id.toString(),
      name: entity.get('name'),
      price: entity.get('price').integer,
      user_id: entity.get('userId').toString(),
      updated_at: entity.get('updatedAt'),
    });
  });

  it('should map only changed fields on update (Entity)', () => {
    const entity = TestEntity.create({
      name: 'Test name',
      price: new Amount({ amount: 750 }),
      userId: new UniqueEntityID('user-456'),
      updatedAt: new Date(),
    });

    const name = 'Updated name';
    entity.update({ name });

    const mapper = new TestEntityMapper();
    const prismaData = mapper.toPrisma(entity, true);

    expect(prismaData).toEqual({
      id: entity.id.toString(),
      name,
      updated_at: entity.get('updatedAt'),
    });
  });

  it('should map ValueObject to Prisma object correctly', () => {
    const valueObject = TestValueObject.create({ value: 'Some Value' });

    const mapper = new TestValueObjectMapper();
    const prismaData = mapper.toPrisma(valueObject);

    expect(prismaData).toEqual({
      value: 'Some Value',
    });
  });

  it('should parse field with parserDomain if provided', () => {
    const mapper = new TestEntityMapper();

    const field: FieldMapping = {
      domainKey: 'price',
      prismaKey: 'price',
      parserDomain: (v: number) => new Amount({ amount: v, isInteger: true }),
    };

    const raw = { price: 200 };

    const parsed = mapper['parseField'](raw, field);

    expect(parsed.float).toEqual(new Amount({ amount: 2 }).float);
  });

  it('should use defaultDomain when raw does not contain the field', () => {
    const mapper = new TestEntityMapper();

    const field: FieldMapping = {
      domainKey: 'price',
      prismaKey: 'price',
      defaultDomain: 999,
      parserDomain: (v: number) => new Amount({ amount: v, isInteger: true }),
    };

    const raw = {}; // Campo não existe no raw

    const parsed = mapper['parseField'](raw, field);

    expect(parsed.float).toEqual(new Amount({ amount: 9.99 }).float);
  });

  it('should throw error if domain is not Entity or ValueObject', () => {
    const mapper = new TestEntityMapper();

    const invalidDomain = { props: {} };

    expect(() => {
      mapper.toPrisma(invalidDomain as any);
    }).toThrowError('Domain must be an instance of Entity or ValueObject');
  });

  it('should create domain object from raw prisma data', () => {
    const date = new Date();

    const raw = {
      name: 'New Entity',
      price: 1000,
      user_id: 'user-789',
      updated_at: date,
    };

    const mapper = new TestEntityMapper();
    const domainObject = mapper.toDomain(raw);

    expect(domainObject).toBeInstanceOf(TestEntity);
    expect(domainObject.get('name')).toBe('New Entity');
    expect(domainObject.get('price')).toBeInstanceOf(Amount);
    expect(domainObject.get('price').integer).toBe(1000);
    expect(domainObject.get('userId').toString()).toBe('user-789');
    expect(domainObject.get('updatedAt')).toBe(date);
  });

  it('should apply parserDomain when using defaultDomain', () => {
    const mapper = new TestEntityMapper();

    const mockParser = vi.fn().mockReturnValue(new Amount({ amount: 123 }));

    const field: FieldMapping = {
      domainKey: 'price',
      prismaKey: 'price',
      defaultDomain: 123,
      parserDomain: mockParser,
    };

    const raw = {};

    mapper['parseField'](raw, field);

    expect(mockParser).toHaveBeenCalledWith(123);
  });

  it('should return null when raw value is null and no defaultDomain is defined', () => {
    const mapper = new TestEntityMapper();

    const field: FieldMapping = {
      domainKey: 'price',
      prismaKey: 'price',
      parserDomain: (v: any) => v,
    };

    const raw = { price: null };

    const result = mapper['parseField'](raw, field);

    expect(result).toBeNull();
  });

  it('should apply parserPrisma and still handle UniqueEntityID and Amount after', () => {
    const entity = TestEntity.create({
      name: 'Test Name',
      price: new Amount({ amount: 10 }),
      userId: new UniqueEntityID('user-999'),
      updatedAt: new Date(),
    });

    const mapper = new TestEntityMapper();

    const mockParserPrisma = vi.fn().mockImplementation((value) => value);

    mapper['fieldMappings'].push({
      domainKey: 'userId',
      prismaKey: 'user_id_custom',
      parserPrisma: mockParserPrisma,
    });

    const prismaData = mapper.toPrisma(entity);

    // Garantir que o parserPrisma foi chamado
    expect(mockParserPrisma).toHaveBeenCalledWith(entity.get('userId'));

    // Mesmo após o parserPrisma, o UniqueEntityID vira string no final
    expect(prismaData['user_id_custom']).toBe(entity.get('userId').toString());
  });

  it('should prioritize method over props when mapping to Prisma', () => {
    const entity = TestEntity.create({
      name: 'Test Name from props',
      price: new Amount({ amount: 5 }),
      userId: new UniqueEntityID('user-123'),
      updatedAt: new Date(),
    });

    const name = 'Name from method';
    const mockName = vi.fn(() => name);

    (entity as any).name = mockName;

    const mapper = new TestEntityMapper();

    mapper['fieldMappings'].push({
      domainKey: 'name',
      prismaKey: 'custom_name',
    });

    const prismaData = mapper.toPrisma(entity);

    // Deve ter usado o valor retornado pelo método "name()"
    expect(mockName).toHaveBeenCalled();
    expect(prismaData.custom_name).toBe(name);
  });

  it('should map value from getter if it exists', () => {
    const entity = TestEntity.create({
      name: 'Test Name',
      price: new Amount({ amount: 5 }),
      userId: new UniqueEntityID('user-123'),
      updatedAt: new Date(),
    });

    const mapper = new TestEntityMapper();
    mapper['fieldMappings'].push({
      domainKey: 'total',
      prismaKey: 'total_price',
    });

    const prismaData = mapper.toPrisma(entity);

    expect(prismaData.total_price).toBe(entity.total);
  });
});
