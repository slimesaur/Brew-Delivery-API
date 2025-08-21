import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { Module } from '@nestjs/common';

import { BlingAuthModule } from './auth/auth.module';
import * as Mappers from './mappers';
import * as Services from './services';

@Module({
  imports: [EnvModule, DatabaseModule, BlingAuthModule],
  providers: [...Object.values(Services), ...Object.values(Mappers)],
  exports: [
    Services.BlingOrdersAuthIntegration,
    Services.BlingOrderIntegration,

    Services.BlingInventoryAuthIntegration,
    Services.BlingInventoryIntegration,

    Services.BlingInvoiceAuthIntegration,
    Services.BlingInvoiceIntegration,
    Mappers.OrderToBlingMapper,
  ],
})
export class BlingModule {}
