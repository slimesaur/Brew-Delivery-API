import * as Notifications from '@/domain/application/notifications';
import { ClassProvider, Module } from '@nestjs/common';

import { AuthModule } from '../auth/auth.module';
import * as WebSockets from './websockets/repositories';
import { WebSocketService } from './websockets/websocket.service';

const providers: ClassProvider[] = [
  {
    provide: Notifications.OrderNotification,
    useClass: WebSockets.WebSocketOrderNotification,
  },
  {
    provide: Notifications.OrderEventNotification,
    useClass: WebSockets.WebSocketOrderEventNotification,
  },
];

@Module({
  imports: [AuthModule],
  providers: [WebSocketService, ...providers],
  exports: [WebSocketService, ...providers.map((provider) => provider.provide)],
})
export class NotificationsModule {}
