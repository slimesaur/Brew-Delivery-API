import { Either } from '@/core/either';
import { InvalidTokenError, TokenExpiredError } from '@/core/errors';

export type DecryptResponse<T> = Either<
  InvalidTokenError | TokenExpiredError,
  T
>;

export type EncrypterMode = 'access' | 'refresh';
export abstract class Encrypter {
  abstract encrypt<T extends {}>(
    payload: T,
    mode: EncrypterMode,
  ): Promise<string>;
  abstract decrypt<T extends {}>(
    token: string,
    mode: EncrypterMode,
    ignoreExpiration?: boolean,
  ): Promise<DecryptResponse<T>>;
  abstract invalidate(token: string): Promise<void>;
}
