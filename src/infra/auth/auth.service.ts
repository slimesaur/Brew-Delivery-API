import { Injectable } from '@nestjs/common';

import { Authenticator } from '@/domain/application/auth';
import { User } from '@/domain/enterprise/entities/user';
import { CacheRepository } from '@/infra/cache/cache-repository';

@Injectable()
export class AuthService extends Authenticator {
  private static CACHE_KEY = '__auth';
  constructor(private cache: CacheRepository) {
    super();
  }

  public codes: Array<{ user: User; code: string }> = [];

  async createCode(user: User, mode: 'email' | 'sms'): Promise<boolean> {
    if (!['email', 'sms'].includes(mode)) return false;

    const code = this.generateCode();

    const key = `${AuthService.CACHE_KEY}:${user.id}`;

    await this.cache.set(key, code, 60 * 3);

    await this.sendCode();

    console.log(`Code for ${user.get('email')}: ${code}`);

    return true;
  }

  async validateCode(user: User, code: string): Promise<boolean> {
    if (!code) return false;

    const key = `${AuthService.CACHE_KEY}:${user.id}`;

    const cachedCode = await this.cache.get(key);

    if (!cachedCode) return false;

    if (cachedCode !== code) return false;

    await this.cache.delete(key);

    return true;
  }

  private generateCode() {
    return Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, '0');
  }

  private async sendCode() {
    // TODO
  }
}
