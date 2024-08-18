import { base64Encode, base64Decode } from './base64';

describe('base64Encode', () => {
  it('should encode a string to base64', () => {
    const key = 'hello';
    const encoded = base64Encode(key);
    expect(encoded).toBe('aGVsbG8=');
  });

  it('should decode a base64 string', () => {
    const key = 'aGVsbG8=';
    const decoded = base64Decode(key);
    expect(decoded).toBe('hello');
  });
});
