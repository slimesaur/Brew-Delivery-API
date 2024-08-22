import { ISendMailOptions, MailerService } from '@nestjs-modules/mailer';
import { Injectable, Logger } from '@nestjs/common';

import { EnvService } from '../env/env.service';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  constructor(
    private mailerService: MailerService,
    private envService: EnvService,
  ) {}

  async send({ template, ...data }: Omit<ISendMailOptions, 'from'>) {
    try {
      await this.mailerService.sendMail({
        ...data,
        template: template,
        from: this.envService.get('MAIL_FROM'),
      });

      return true;
    } catch (err) {
      this.logger.error('Error on send mail');
      this.logger.error(err);
      return false;
    }
  }
}
