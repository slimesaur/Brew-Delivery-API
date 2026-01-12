import * as I from '@/domain/application/integrations';
import { ClassProvider, Module } from '@nestjs/common';

import { AuthIntegrationService } from './auth-integrations.service';
import { BlingModule } from './bling/bling.module';
import { FoodyDeliveryInterationModule } from './foody/foody-delivery.module';
import { IFoodModule } from './ifood/ifood.module';
import { IntegrationsService } from './integrations.service';
import { LocalModule } from './local/local.module';
import { OpenDeliveryModule } from './opendelivery/opendelivery.module';
import { OrderCompletionIntegrationsService } from './order-completion-integrations.service';

const providers: ClassProvider[] = [
  {
    provide: I.OrderChannelIntegration,
    useClass: IntegrationsService,
  },
  {
    provide: I.AuthIntegration,
    useClass: AuthIntegrationService,
  },
  {
    provide: I.OrderCompletionIntegration,
    useClass: OrderCompletionIntegrationsService,
  },
];

@Module({
  imports: [
    IFoodModule,
    BlingModule,
    FoodyDeliveryInterationModule,
    LocalModule,
    OpenDeliveryModule,
  ],
  providers: providers,
  exports: providers.map((provider) => provider.provide),
})
export class IntegrationsModule {}
