import { Module } from '@nestjs/common';

import { IfoodModule } from './ifood/ifood.module';

@Module({
  imports: [IfoodModule],
  exports: [IfoodModule],
})
export class IntegrationsModule {}
