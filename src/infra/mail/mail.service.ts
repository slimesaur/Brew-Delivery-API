import { ISendMailOptions, MailerService } from '@nestjs-modules/mailer';
import { Injectable, LoggerService } from '@nestjs/common';

import { EnvService } from '../env/env.service';

@Injectable()
export class MailService {
  constructor(
    private mailerService: MailerService,
    private envService: EnvService,
    private loggerService: LoggerService,
  ) {}

  async send(data: Omit<ISendMailOptions, 'from'>) {
    try {
      await this.mailerService.sendMail({
        ...data,
        from: this.envService.get('MAIL_FROM'),
      });

      return true;
    } catch (err) {
      await this.loggerService.error(err);

      return false;
    }
  }
}
