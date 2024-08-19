import { ISendMailOptions, MailerService } from '@nestjs-modules/mailer';
import { Injectable } from '@nestjs/common';
import { resolve } from 'node:path';

import { EnvService } from '../env/env.service';

@Injectable()
export class MailService {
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
      console.error('[MailService] Error on send mail', err);
      return false;
    }
  }
}
