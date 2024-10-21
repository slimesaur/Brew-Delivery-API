import { ClassProvider, Module } from '@nestjs/common';

import { EnvModule } from '../env/env.module';

import { FoodyDeliveryFreight } from './foody-delivery-freight';
import { DirectFreightCalculator } from './direct-freight-calculator';

import * as D from '@/domain/application/delivery';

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
  imports: [EnvModule],
  providers: providers,
  exports: providers.map((provider) => provider.provide),
})
export class DeliveryModule {}
