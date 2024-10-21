import {
  AuthenticationCodeSms,
  AuthenticationCodeSmsProps,
} from '@/domain/application/sms/authentication-code-sms';
import { Injectable } from '@nestjs/common';

import { ClickSendService } from '../clicksend.service';

@Injectable()
export class ClicksendAuthenticationCodeSms implements AuthenticationCodeSms {
  constructor(private sms: ClickSendService) {}

  async send({ code, name, to }: AuthenticationCodeSmsProps): Promise<boolean> {
    return this.sms.send({
      to,
      template: {
        name: 'authentication-code-sms.hbs',
        data: {
          code,
          name,
        },
      },
    });
  }
}
