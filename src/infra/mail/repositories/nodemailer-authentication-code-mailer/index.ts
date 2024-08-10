import { Injectable } from '@nestjs/common';
import { MailService } from '../../mail.service';
import {
  AuthenticationCodeMailer,
  AuthenticationCodeMailerProps,
} from '@/domain/application/mail/authentication-code-mailer';

@Injectable()
export class NodemailerAuthenticationCodeMailer
  implements AuthenticationCodeMailer
{
  constructor(private mail: MailService) {}

  async send({
    code,
    name,
    to,
  }: AuthenticationCodeMailerProps): Promise<boolean> {
    return this.mail.send({
      to: to,
      subject: 'Código de validação',
      template: __dirname + '/template.hbs',
      context: {
        code,
        name,
      },
    });
  }
}
