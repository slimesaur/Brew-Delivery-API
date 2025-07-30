import {
  MergeCompanyUserMetricsUseCase,
  MergeUsersUseCase,
} from '@/domain/application/use-cases';
import { CryptographyModule } from '@/infra/cryptography/cryptography.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { IFoodAuthModule } from './auth/auth.module';
import * as Services from './services';

@Module({
  imports: [EnvModule, DatabaseModule, IFoodAuthModule, CryptographyModule],
  providers: [
    ...Object.values(Services),
    MergeUsersUseCase,
    MergeCompanyUserMetricsUseCase,
  ],
  exports: [Services.IFoodChannelIntegrations, Services.IFoodAuthIntegrations],
})
export class IFoodModule {}
