import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { FoodyDeliveryAuthIntegrations } from './foody-delivery.service';

@Module({
  imports: [EnvModule, DatabaseModule],
  providers: [FoodyDeliveryAuthIntegrations],
  exports: [FoodyDeliveryAuthIntegrations],
})
export class FoodyDeliveryInterationModule {}
