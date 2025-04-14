import * as I from '@/domain/application/integrations';
import { ClassProvider, Module } from '@nestjs/common';

import { BlingModule } from './bling/bling.module';
import { IFoodModule } from './ifood/ifood.module';
import { IntegrationsService } from './integrations.service';

const providers: ClassProvider[] = [
  {
    provide: I.OrderChannelIntegration,
    useClass: IntegrationsService,
  },
];

@Module({
  imports: [IFoodModule, BlingModule],
  providers: providers,
  exports: providers.map((provider) => provider.provide),
})
export class IntegrationsModule {}
