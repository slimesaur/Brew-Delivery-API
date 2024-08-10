import { User } from '../../enterprise/entities/user';

export abstract class Authenticator {
  abstract createCode(user: User, mode: 'email' | 'sms'): Promise<boolean>;
  abstract validateCode(user: User, code: string): Promise<boolean>;
}
