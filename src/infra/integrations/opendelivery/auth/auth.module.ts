import { DatabaseModule } from '@/infra/database/database.module';
import { Module } from '@nestjs/common';

import { OpenDeliveryConfigService } from '../configs';
import { OpenDeliveryService } from './api.service';
import { OpenDeliveryAuthService } from './auth.service';
import { OpenDeliveryAuth } from './implementations/opendelivery.auth';

@Module({
  imports: [DatabaseModule],
  providers: [
    OpenDeliveryConfigService,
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
