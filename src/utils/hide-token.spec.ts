import { hideToken } from './hide-token';

describe('hideToken', () => {
  it('should return the token with the middle hidden', () => {
    const token = '1234567890';

    const hiddenToken = hideToken(token);

    expect(hiddenToken).toBe('12...90');
  });

  it('should return an empty string when the token is not provided', () => {
    const hiddenToken = hideToken();

    expect(hiddenToken).toBe('');
  });

  it('should return the token with the middle hidden', () => {
    const token = '123456789';

    const hiddenToken = hideToken(token);

    expect(hiddenToken).toBe('12...89');
  });
});
