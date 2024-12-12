import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { IFoodService } from './api.service';
import { IFoodAuthService } from './auth.service';

@Module({
  imports: [EnvModule, DatabaseModule],
  providers: [IFoodService, IFoodAuthService],
  exports: [IFoodService],
})
export class IFoodAuthModule {}
