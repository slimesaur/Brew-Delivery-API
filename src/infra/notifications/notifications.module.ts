import { ClassProvider, Module } from '@nestjs/common';

import { WebSocketService } from './websockets/websocket.service';

import * as Notifications from '@/domain/application/notifications';
import * as WebSockets from './websockets/repositories';
import { AuthModule } from '../auth/auth.module';

const providers: ClassProvider[] = [
  {
    provide: Notifications.OrderNotification,
    useClass: WebSockets.WebSocketOrderNotification,
  },
];

@Module({
  imports: [AuthModule],
  providers: [WebSocketService, ...providers],
  exports: [WebSocketService, ...providers.map((provider) => provider.provide)],
})
export class NotificationsModule {}
