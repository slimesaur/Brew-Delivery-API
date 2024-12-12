import * as Subscribers from '@/domain/application/subscribers';
import { Module } from '@nestjs/common';

import { DatabaseModule } from '../database/database.module';
import { NotificationsModule } from '../notifications/notifications.module';

@Module({
  imports: [DatabaseModule, NotificationsModule],
  providers: [...Object.values(Subscribers)],
})
export class EventsModule {}
