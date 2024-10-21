import { SendNotificationUseCase } from '@/domain/application/use-cases';
import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  providers: [SendNotificationUseCase],
})
export class EventsModule {}
