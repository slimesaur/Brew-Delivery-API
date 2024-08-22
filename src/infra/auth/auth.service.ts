import { Injectable, Logger } from '@nestjs/common';

import { Authenticator } from '@/domain/application/auth';
import { User } from '@/domain/enterprise/entities/user';
import { AuthenticationCodeMailer } from '@/domain/application/mail';
import { AuthenticationCodeSms } from '@/domain/application/sms';

import { CacheRepository } from '@/infra/cache/cache-repository';

@Injectable()
export class AuthService extends Authenticator {
  private readonly logger = new Logger(AuthService.name);
  private static CACHE_KEY = '__auth';
  constructor(
    private cache: CacheRepository,
    private mail: AuthenticationCodeMailer,
    private sms: AuthenticationCodeSms,
  ) {
    super();
  }

  public codes: Array<{ user: User; code: string }> = [];

  async createCode(user: User, mode: 'email' | 'sms'): Promise<boolean> {
    if (!['email', 'sms'].includes(mode)) return false;

    const code = this.generateCode();

    const key = `${AuthService.CACHE_KEY}:${user.id}`;

    await this.cache.set(key, code, 60 * 3);

    this.logger.debug(`Generated code ${code} for user ${user.id}`);

    return await this.sendCode(user, code, mode);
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

  private async sendCode(user: User, code: string, mode: 'email' | 'sms') {
    if (mode === 'email') {
      return await this.mail.send({
        code,
        name: user.get('name'),
        to: user.get('email'),
      });
    } else {
      return await this.sms.send({
        code,
        name: user.get('name'),
        to: user.get('phone'),
      });
    }
  }
}
