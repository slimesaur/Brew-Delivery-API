import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { BlingAuthModule } from './auth/auth.module';
import * as Services from './services';

@Module({
  imports: [EnvModule, DatabaseModule, BlingAuthModule],
  providers: [...Object.values(Services)],
  exports: [Services.BlingAuthIntegrations],
})
export class BlingModule {}
