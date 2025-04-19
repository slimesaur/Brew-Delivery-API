import * as D from '@/domain/application/delivery';
import { ClassProvider, Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';
import { EnvModule } from '../env/env.module';
import { IntegrationsModule } from '../integrations/integrations.module';
import { DirectFreightCalculator } from './direct-freight-calculator';
import { FoodyModule } from './foody/foody.module';
import { FoodyDeliveryService } from './foody/foody.service';

const providers: ClassProvider[] = [
  {
    provide: D.FreightCalculator,
    useClass: DirectFreightCalculator,
  },
  {
    provide: D.DeliveryService,
    useClass: FoodyDeliveryService,
  },
];

@Module({
  imports: [EnvModule, DatabaseModule, FoodyModule, IntegrationsModule],
  providers: providers,
  exports: providers.map((provider) => provider.provide),
})
export class DeliveryModule {}
