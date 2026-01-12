import { DatabaseModule } from '@/infra/database/database.module';
import { Module } from '@nestjs/common';

import { OpenDeliveryConfigService } from '../configs';
import { OpenDeliveryService } from './api.service';
import { OpenDeliveryAuthService } from './auth.service';
import { KeetaAuth } from './implementations/keeta.auth';
import { OpenDeliveryAuth } from './implementations/opendelivery.auth';

@Module({
  imports: [DatabaseModule],
  providers: [
    OpenDeliveryConfigService,
    KeetaAuth,
    OpenDeliveryAuth,
    OpenDeliveryAuthService,
    OpenDeliveryService,
  ],
  exports: [
    OpenDeliveryConfigService,
    OpenDeliveryAuthService,
    OpenDeliveryService,
  ],
})
export class OpenDeliveryAuthModule {}
