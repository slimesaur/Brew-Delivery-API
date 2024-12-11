import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { IfoodController } from './ifood.controller';
import { IfoodService } from './ifood.service';
import * as Service from './services';

@Module({
  imports: [EnvModule, DatabaseModule],
  controllers: [IfoodController],
  providers: [IfoodService, ...Object.values(Service)],
  exports: [],
})
export class IfoodModule {}
