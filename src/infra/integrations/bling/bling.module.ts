import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { BlingAuthModule } from './auth/auth.module';
import { BlingController } from './bling.controller';
import * as Services from './services';

@Module({
  imports: [EnvModule, DatabaseModule, BlingAuthModule],
  controllers: [BlingController],
  providers: [...Object.values(Services)],
  exports: [],
})
export class BlingModule {}
