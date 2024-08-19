import { ClassProvider, Module } from '@nestjs/common';

import { EnvModule } from '../env/env.module';

import { ClickSendService } from './clicksend/clicksend.service';

import * as D from '@/domain/application/sms';

import * as I from './clicksend/repositories';

const providers: ClassProvider[] = [
  {
    provide: D.AuthenticationCodeSms,
    useClass: I.ClicksendAuthenticationCodeSms,
  },
];

@Module({
  imports: [EnvModule],
  providers: [ClickSendService, ...providers],
  exports: [ClickSendService, ...providers.map((provider) => provider.provide)],
})
export class SmsModule {}
