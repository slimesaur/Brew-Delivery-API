import * as D from '@/domain/application/delivery';
import { DatabaseModule } from '@/infra/database/database.module';
import { EnvModule } from '@/infra/env/env.module';
import { ClassProvider, Module } from '@nestjs/common';

import { FoodyController } from './foody.controller';
import { FoodyDeliveryService } from './foody.service';

const providers: ClassProvider[] = [
  {
    provide: D.DeliveryService,
    useClass: FoodyDeliveryService,
  },
];

@Module({
  imports: [EnvModule, DatabaseModule],
  controllers: [FoodyController],
  providers: [...providers, FoodyDeliveryService],
  exports: providers.map((provider) => provider.provide),
})
export class FoodyModule {}
