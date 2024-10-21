import {
  AuthenticationCodeMailer,
  AuthenticationCodeMailerProps,
} from '@/domain/application/mail/authentication-code-mailer';
import { Injectable } from '@nestjs/common';

import { MailService } from '../mail.service';

@Injectable()
export class MailerAuthenticationCode implements AuthenticationCodeMailer {
  constructor(private mail: MailService) {}

  async send({
    code,
    name,
    to,
  }: AuthenticationCodeMailerProps): Promise<boolean> {
    return this.mail.send({
      to: to,
      subject: 'Código de validação',
      template: 'authentication-code-mailer.hbs',
      context: {
        code,
        name,
        email: to,
      },
    });
  }
}
