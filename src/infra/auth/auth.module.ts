import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { APP_GUARD } from '@nestjs/core';

import { Authenticator } from '@/domain/application/auth';

import { EnvService } from '../env/env.service';
import { EnvModule } from '../env/env.module';
import { CacheModule } from '../cache/cache.module';
import { MailModule } from '../mail/mail.module';
import { SmsModule } from '../sms/sms.module';

import { JwtStrategy } from './jwt.strategy';
import { JwtAuthGuard } from './jwt-auth.guard';
import { AuthService } from './auth.service';
import { JwtHelper } from './jwt.helper';
import { CryptographyModule } from '../cryptography/cryptography.module';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      imports: [EnvModule],
      inject: [EnvService],
      global: true,
      useFactory(env: EnvService) {
        const privateKey = env.get('JWT_ACCESS_PRIVATE_KEY');
        const publicKey = env.get('JWT_ACCESS_PUBLIC_KEY');
        const expiresIn = env.get('JWT_ACCESS_EXPIRES_IN_HOURS');

        return {
          signOptions: { algorithm: 'RS256', expiresIn: `${expiresIn}h` },
          privateKey: Buffer.from(privateKey, 'base64'),
          publicKey: Buffer.from(publicKey, 'base64'),
        };
      },
    }),
    CacheModule,
    MailModule,
    SmsModule,
    CryptographyModule,
  ],
  providers: [
    JwtStrategy,
    JwtHelper,
    EnvService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
    {
      provide: Authenticator,
      useClass: AuthService,
    },
  ],
  exports: [Authenticator, JwtHelper],
})
export class AuthModule {}
