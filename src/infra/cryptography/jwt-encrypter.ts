import { Injectable, Logger } from '@nestjs/common';
import { JwtService, TokenExpiredError as JwtExpired } from '@nestjs/jwt';

import {
  DecryptResponse,
  Encrypter,
} from '@/domain/application/cryptography/encrypter';
import { TokenExpiredError, InvalidTokenError } from '@/core/errors';
import { left, right } from '@/core/either';

import { CacheRepository } from '../cache/cache-repository';
import { EnvService } from '../env/env.service';

@Injectable()
export class JwtEncrypter implements Encrypter {
  private readonly logger = new Logger(JwtEncrypter.name);
  constructor(
    private jwtService: JwtService,
    private cache: CacheRepository,
    private env: EnvService,
  ) {}

  async encrypt<T extends {}>(
    payload: T,
    mode: 'refresh' | 'access',
  ): Promise<string> {
    const { privateKey, expiresIn } = this.getKeys(mode);

    const token = await this.jwtService.signAsync(payload, {
      privateKey,
      expiresIn: `${expiresIn}h`,
    });

    if (mode === 'refresh') {
      this.logger.debug(
        `Setting refresh token in cache, ${JSON.stringify(payload)}`,
      );
      await this.cache.set(token, '1', expiresIn * 60 * 60);
    }

    return token;
  }

  async decrypt<T extends {}>(
    token: string,
    mode: 'refresh' | 'access',
    ignoreExpiration = false,
  ): Promise<DecryptResponse<T>> {
    try {
      const { publicKey } = this.getKeys(mode);

      const payload = await this.jwtService.verifyAsync(token, {
        publicKey,
        ignoreExpiration,
      });

      if (mode === 'refresh') {
        const exists = await this.cache.get(token);

        this.logger.debug(
          `Checking if refresh token exists in cache: ${Boolean(exists)}`,
        );

        if (!exists) {
          left(new InvalidTokenError());
        }
      }

      return right(payload as T);
    } catch (error) {
      if (error instanceof JwtExpired) {
        return left(new TokenExpiredError());
      }

      return left(new InvalidTokenError());
    }
  }

  async invalidate(token: string) {
    try {
      await this.cache.delete(token);
    } catch {
      // IGNORE
    }
  }

  private getKeys(mode: 'refresh' | 'access') {
    let privateKey = this.env.get('JWT_ACCESS_PRIVATE_KEY');
    let publicKey = this.env.get('JWT_ACCESS_PUBLIC_KEY');
    let expiresIn = this.env.get('JWT_ACCESS_EXPIRES_IN_HOURS');

    if (mode === 'refresh') {
      privateKey = this.env.get('JWT_REFRESH_PRIVATE_KEY');
      publicKey = this.env.get('JWT_REFRESH_PUBLIC_KEY');
      expiresIn = this.env.get('JWT_REFRESH_EXPIRES_IN_HOURS');
    }

    return {
      privateKey: Buffer.from(privateKey, 'base64'),
      publicKey: Buffer.from(publicKey, 'base64'),
      expiresIn: expiresIn,
    };
  }
}
