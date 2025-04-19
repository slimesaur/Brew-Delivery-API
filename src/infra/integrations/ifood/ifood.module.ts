import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { IFoodAuthModule } from './auth/auth.module';
import * as Services from './services';

@Module({
  imports: [EnvModule, DatabaseModule, IFoodAuthModule],
  providers: [...Object.values(Services)],
  exports: [Services.IFoodChannelIntegrations, Services.IFoodAuthIntegrations],
})
export class IFoodModule {}
