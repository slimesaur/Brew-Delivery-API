import { Module } from '@nestjs/common';

import { IFoodModule } from './ifood/ifood.module';

@Module({
  imports: [IFoodModule],
  exports: [],
})
export class IntegrationsModule {}
