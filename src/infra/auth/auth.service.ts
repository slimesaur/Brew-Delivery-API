import { Injectable } from '@nestjs/common';

import { Authenticator } from '@/domain/application/auth';
import { User } from '@/domain/enterprise/entities/user';

@Injectable()
export class AuthService extends Authenticator {
  public codes: Array<{ user: User; code: string }> = [];

  async createCode(user: User, mode: 'email' | 'sms'): Promise<boolean> {
    if (!['email', 'sms'].includes(mode)) return false;

    const code = Math.floor(Math.random() * 1000000)
      .toString()
      .padStart(6, '0');

    this.codes.push({ user, code: code });

    return true;
  }

  async validateCode(user: User, code: string): Promise<boolean> {
    const index = this.codes.findIndex(
      (c) => c.user.equals(user) && c.code === code,
    );

    if (index === -1) {
      return false;
    }

    this.codes.splice(index, 1);

    return true;
  }
}
