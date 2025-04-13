import * as I from '@/domain/application/integrations';
import { ClassProvider, Module } from '@nestjs/common';

import { IFoodModule } from './ifood/ifood.module';
import { IntegrationsService } from './integrations.service';

const providers: ClassProvider[] = [
  {
    provide: I.OrderChannelIntegration,
    useClass: IntegrationsService,
  },
];

@Module({
  imports: [IFoodModule],
  providers: providers,
  exports: providers.map((provider) => provider.provide),
})
export class IntegrationsModule {}
