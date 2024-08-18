import { randomUUID } from 'node:crypto';

import { left, right } from '@/core/either';
import { InvalidTokenError, TokenExpiredError } from '@/core/errors';
import {
  DecryptResponse,
  Encrypter,
  EncrypterMode,
} from '@/domain/application/cryptography/encrypter';

export class FakeEncrypter implements Encrypter {
  public secretAccess = 'fake_access';
  public secretRefresh = 'fake_refresh';
  public expiresAccessInSec = 60 * 60;
  public expiresRefreshInSec = 60 * 120;
  public items: Record<string, string> = {};

  async encrypt<T extends {}>(payload: T, mode: EncrypterMode) {
    const expires =
      mode === 'access' ? this.expiresAccessInSec : this.expiresRefreshInSec;

    const expires_in = new Date().getTime() + expires * 1000;

    const secret = mode === 'access' ? this.secretAccess : this.secretRefresh;

    const id = randomUUID();

    const token = JSON.stringify({
      secret,
      expires_in,
      id,
      ...payload,
    });

    if (mode === 'refresh') {
      this.items[id] = '1';
    }

    return token;
  }

  async decrypt<T extends {}>(
    token: string,
    mode: EncrypterMode,
    ignoreExpiration = false,
  ): Promise<DecryptResponse<T>> {
    try {
      const decoded = JSON.parse(token);

      const { secret, expires_in, id } = decoded;

      if (!secret || !expires_in || !id) {
        return left(new InvalidTokenError());
      }

      if (mode === 'access' && secret !== this.secretAccess) {
        return left(new InvalidTokenError());
      } else if (
        mode === 'refresh' &&
        (secret !== this.secretRefresh || this.items[id] !== '1')
      ) {
        return left(new InvalidTokenError());
      }

      if (!ignoreExpiration) {
        if (new Date().getTime() > expires_in) {
          return left(new TokenExpiredError());
        }
      }

      delete decoded.secret;
      delete decoded.expires_in;

      return right(decoded as T);
    } catch {
      return left(new InvalidTokenError());
    }
  }

  async invalidate(token: string) {
    const { id } = JSON.parse(token);
    delete this.items[id];
  }
}
