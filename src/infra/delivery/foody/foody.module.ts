import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { IntegrationsModule } from '@/infra/integrations/integrations.module';
import { Module } from '@nestjs/common';

import { FoodyDeliveryService } from './foody.service';

@Module({
  imports: [EnvModule, DatabaseModule, IntegrationsModule],
  providers: [FoodyDeliveryService],
  exports: [FoodyDeliveryService],
})
export class FoodyModule {}
