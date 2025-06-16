import { resolveValue } from './resolve-value';

describe('resolveValue', () => {
  it('should return the provided value when it is defined and truthy', () => {
    const value = 'testValue';
    const defaultValue = 'defaultValue';

    const result = resolveValue(value, defaultValue);

    expect(result).toBe(value);
  });

  it('should return the default value when the provided value is undefined', () => {
    const value = undefined;
    const defaultValue = 'defaultValue';

    const result = resolveValue(value, defaultValue);

    expect(result).toBe(defaultValue);
  });

  it('should return the default value when the provided value is null', () => {
    const value = null;
    const defaultValue = 'defaultValue';

    const result = resolveValue(value, defaultValue);

    expect(result).toBeNull();
  });

  it('should return the value when the provided value is falsy', () => {
    const value = '';
    const defaultValue = 'defaultValue';

    const result = resolveValue(value, defaultValue);

    expect(result).toBe(value);
  });

  it('should return the provided value when it is defined and falsy but non-null (like 0)', () => {
    const value = 0;
    const defaultValue = 42;

    const result = resolveValue(value, defaultValue);

    expect(result).toBe(value);
  });

  it('should apply the parse function to the resolved value when provided', () => {
    const value: string = '123';
    const defaultValue = 'defaultValue';
    const parse = (data: string) => parseInt(data, 10);

    const result = resolveValue(value, defaultValue, parse);

    expect(result).toBe(123);
  });

  it('should apply the parse function to the default value when value is undefined', () => {
    const value = undefined;
    const defaultValue = '456';
    const parse = (data: string) => parseInt(data, 10);

    const result = resolveValue(value, defaultValue, parse);

    expect(result).toBe(456);
  });

  it('should handle complex types with a parse function', () => {
    const value = { id: 1, name: 'Test' };
    const defaultValue = { id: 0, name: 'Default' };
    const parse = (data: { id: number; name: string }) => data.name;

    const result = resolveValue(value, defaultValue, parse);

    expect(result).toBe('Test');
  });

  it('should return null when value is null, even with parse function', () => {
    const value = null;
    const defaultValue = { id: 0, name: 'Default' };
    const parse = (data: { id: number; name: string }) => data.name;

    const result = resolveValue(value, defaultValue, parse);

    expect(result).toBeNull();
  });

  it('should return undefined when both value and defaultValue are undefined, even with parse function', () => {
    const value = undefined;
    const defaultValue = undefined;
    const parse = vi.fn();

    const result = resolveValue(value, defaultValue, parse);

    expect(result).toBeUndefined();
    expect(parse).not.toHaveBeenCalled();
  });
});
