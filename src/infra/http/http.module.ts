import * as UseCases from '@/domain/application/use-cases';
import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';

import { AuthModule } from '../auth/auth.module';
import { CryptographyModule } from '../cryptography/cryptography.module';
import { DatabaseModule } from '../database/database.module';
import { DeliveryModule } from '../delivery/delivery.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import { StorageModule } from '../storage/storage.module';
import { ValidatorModule } from '../validator/validator.module';
import * as Controllers from './controllers';
import { TransformInterceptor } from './interceptors';

@Module({
  imports: [
    DatabaseModule,
    CryptographyModule,
    StorageModule,
    ValidatorModule,
    AuthModule,
    DeliveryModule,
    IntegrationsModule,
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
