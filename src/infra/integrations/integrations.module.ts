import * as I from '@/domain/application/integrations';
import { ClassProvider, Module } from '@nestjs/common';

import { AuthIntegrationService } from './auth-integrations.service';
import { BlingModule } from './bling/bling.module';
import { FoodyDeliveryInterationModule } from './foody/foody-delivery.module';
import { IFoodModule } from './ifood/ifood.module';
import { IntegrationsService } from './integrations.service';
import { InventoryIntegrationsService } from './inventory-integrations.service';
import { InvoiceIntegrationsService } from './invoice-integrations.service';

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
    provide: I.InvoiceIntegration,
    useClass: InvoiceIntegrationsService,
  },
  {
    provide: I.InventoryIntegration,
    useClass: InventoryIntegrationsService,
  },
];

@Module({
  imports: [IFoodModule, BlingModule, FoodyDeliveryInterationModule],
  providers: providers,
  exports: providers.map((provider) => provider.provide),
})
export class IntegrationsModule {}
