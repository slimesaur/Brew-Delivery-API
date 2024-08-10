import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';

import { MailService } from './mail.service';
import { EnvService } from '../env/env.service';

import { AuthenticationCodeMailer } from '@/domain/application/mail';

import { NodemailerAuthenticationCodeMailer } from './repositories';

@Module({
  imports: [
    MailerModule.forRootAsync({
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
      inject: [EnvService],
    }),
  ],
  providers: [
    MailService,
    {
      provide: AuthenticationCodeMailer,
      useClass: NodemailerAuthenticationCodeMailer,
    },
  ],
  exports: [MailService, AuthenticationCodeMailer],
})
export class MailModule {}
