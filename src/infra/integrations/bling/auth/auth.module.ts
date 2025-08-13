import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { BlingService } from './bling.service';
import { BlingAuthService } from './auth.service';

@Module({
  imports: [EnvModule, DatabaseModule],
  providers: [BlingService, BlingAuthService],
  exports: [BlingService],
})
export class BlingAuthModule {}
