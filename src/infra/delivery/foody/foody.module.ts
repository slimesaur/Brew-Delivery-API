import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { FoodyController } from './foody.controller';
import { FoodyDeliveryService } from './foody.service';

@Module({
  imports: [EnvModule, DatabaseModule],
  controllers: [FoodyController],
  providers: [FoodyDeliveryService],
  exports: [FoodyDeliveryService],
})
export class FoodyModule {}
