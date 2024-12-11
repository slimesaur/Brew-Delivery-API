import * as D from '@/domain/application/delivery';
import { ClassProvider, Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';
import { EnvModule } from '../env/env.module';
import { DirectFreightCalculator } from './direct-freight-calculator';
import { FoodyDeliveryFreight } from './foody-delivery-freight';

const providers: ClassProvider[] = [
  {
    provide: D.Freight,
    useClass: FoodyDeliveryFreight,
  },
  {
    provide: D.FreightCalculator,
    useClass: DirectFreightCalculator,
  },
];

@Module({
  imports: [EnvModule, DatabaseModule],
  providers: providers,
  exports: providers.map((provider) => provider.provide),
})
export class DeliveryModule {}
