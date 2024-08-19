import { ClassProvider, Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';

import { MailService } from './mail.service';
import { EnvModule } from '../env/env.module';
import { EnvService } from '../env/env.service';

import * as D from '@/domain/application/mail';
import * as I from './repositories';

const providers: ClassProvider[] = [
  {
    provide: D.AuthenticationCodeMailer,
    useClass: I.MailerAuthenticationCode,
  },
];

@Module({
  imports: [
    MailerModule.forRootAsync({
      imports: [EnvModule],
      inject: [EnvService],
      useFactory: (env: EnvService) => ({
        transport: {
          host: env.get('MAIL_HOST'),
          port: env.get('MAIL_PORT'),
          secure: env.get('MAIL_SECURE'),
          ignoreTLS: !env.get('MAIL_TLS'),
          auth: {
            user: env.get('MAIL_USER'),
            pass: env.get('MAIL_PASS'),
          },
        },
        defaults: {
          from: `"No Reply" <${env.get('MAIL_FROM')}>`,
        },
        preview: env.get('MAIL_PREVIEW'),
        template: {
          dir: __dirname + '/templates',
          adapter: new HandlebarsAdapter(),
          options: {
            strict: true,
          },
        },
      }),
    }),
    EnvModule,
  ],
  providers: [MailService, ...providers],
  exports: [MailService, ...providers.map((provider) => provider.provide)],
})
export class MailModule {}
