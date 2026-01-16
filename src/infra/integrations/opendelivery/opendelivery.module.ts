import {
  MergeCompanyUserMetricsUseCase,
  MergeUsersUseCase,
} from '@/domain/application/use-cases';
import { CryptographyModule } from '@/infra/cryptography/cryptography.module';
import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { OpenDeliveryAuthModule } from './auth/auth.module';
import { OpenDeliveryConfigService } from './configs';
import { OpenDeliveryOrderValidatorService } from './implementations';
import * as Services from './services';

@Module({
  imports: [
    DatabaseModule,
    OpenDeliveryAuthModule,
    CryptographyModule,
    EnvModule,
  ],
  providers: [
    OpenDeliveryConfigService,
    OpenDeliveryOrderValidatorService,
    ...Object.values(Services),
    MergeUsersUseCase,
    MergeCompanyUserMetricsUseCase,
  ],
  exports: [
    OpenDeliveryConfigService,
    Services.OpenDeliveryChannelIntegrations,
    Services.OpenDeliveryAuthIntegrations,
  ],
})
export class OpenDeliveryModule {}
