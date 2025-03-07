import { Module } from '@nestjs/common';

import { IFoodModule } from './ifood/ifood.module';
import { IntegrationsService } from './integrations.service';

@Module({
  imports: [IFoodModule],
  providers: [IntegrationsService],
  exports: [IntegrationsService],
})
export class IntegrationsModule {}
