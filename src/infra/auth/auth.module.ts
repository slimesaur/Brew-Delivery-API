import { Authenticator } from '@/domain/application/auth';
import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';

import { CacheModule } from '../cache/cache.module';
import { CryptographyModule } from '../cryptography/cryptography.module';
import { EnvModule } from '../env/env.module';
import { EnvService } from '../env/env.service';
import { MailModule } from '../mail/mail.module';
import { SmsModule } from '../sms/sms.module';
import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';
import { JwtHelper } from './jwt.helper';
import { JwtStrategy } from './jwt.strategy';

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
