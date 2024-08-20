import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';

import * as UseCases from '@/domain/application/use-cases';

import { DatabaseModule } from '../database/database.module';
import { CryptographyModule } from '../cryptography/cryptography.module';
import { StorageModule } from '../storage/storage.module';
import { ValidatorModule } from '../validator/validator.module';
import { AuthModule } from '../auth/auth.module';

import * as Controllers from './controllers';
import { TransformInterceptor } from './interceptors';

@Module({
  imports: [
    DatabaseModule,
    CryptographyModule,
    StorageModule,
    ValidatorModule,
    AuthModule,
  ],
  controllers: [...Object.values(Controllers)],
  providers: [
    {
      provide: APP_INTERCEPTOR,
      useClass: TransformInterceptor,
    },
    ...Object.values(UseCases),
  ],
})
export class HttpModule {}
