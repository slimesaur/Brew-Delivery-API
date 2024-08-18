import { ValueObject } from './value-object';

class TestValueObject extends ValueObject<{ value: string }> {
  constructor(props: { value: string }) {
    super(props);
  }
}

describe('value object', () => {
  it('should be able to create a value object', () => {
    const valueObject = new TestValueObject({ value: 'test' });

    expect(valueObject).toBeInstanceOf(TestValueObject);
  });

  it('should be able to compare two value objects', () => {
    const valueObject1 = new TestValueObject({ value: 'test' });
    const valueObject2 = new TestValueObject({ value: 'test' });

    expect(valueObject1.equals(valueObject2)).toBe(true);
  });

  it('should be able to compare two different value objects', () => {
    const valueObject1 = new TestValueObject({ value: 'test' });
    const valueObject2 = new TestValueObject({ value: 'test2' });

    expect(valueObject1.equals(valueObject2)).toBe(false);
  });

  it('should be able to compare null value objects', () => {
    const valueObject1 = new TestValueObject({ value: 'test' });

    expect(valueObject1.equals(null as unknown as TestValueObject)).toBe(false);
  });

  it('should be able to compare undefined value objects', () => {
    const valueObject1 = new TestValueObject({ value: 'test' });
    const valueObject2 = new TestValueObject(
      undefined as unknown as { value: string },
    );

    expect(valueObject1.equals(valueObject2)).toBe(false);
  });
});
