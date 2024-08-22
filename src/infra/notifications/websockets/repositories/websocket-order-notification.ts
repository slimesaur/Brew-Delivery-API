import { Injectable } from '@nestjs/common';

import { OrderNotification } from '@/domain/application/notifications';

import { WebSocketService } from '../websocket.service';
import { Model } from '@/infra/http/presenters/order-presenter';

@Injectable()
export class WebSocketOrderNotification extends OrderNotification {
  constructor(private readonly websocketService: WebSocketService) {
    super();
  }
  async notify(order: Model): Promise<void> {
    await this.websocketService.emitToUser(
      order.get('clientId').toString(),
      'order',
      order,
    );

    await this.websocketService.emitToUser(
      order.get('companyId').toString(),
      'order',
      order,
    );
  }
}
