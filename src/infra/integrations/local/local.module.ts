import { Module } from '@nestjs/common';

import { LocalChannelIntegration } from './local-channel-integration.service';

@Module({
  providers: [LocalChannelIntegration],
  exports: [LocalChannelIntegration],
})
export class LocalModule {}
