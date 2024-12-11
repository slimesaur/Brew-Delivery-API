import { OrderNotification } from '@/domain/application/notifications';
import { Order } from '@/domain/enterprise/entities';
import { OrderPresenter } from '@/domain/enterprise/presenters';
import { Injectable } from '@nestjs/common';

import { WebSocketService } from '../websocket.service';

@Injectable()
export class WebSocketOrderNotification extends OrderNotification {
  constructor(private readonly websocketService: WebSocketService) {
    super();
  }
  async notify(order: Order): Promise<void> {
    const parsed = OrderPresenter.Presenter.serialize(order);

    await this.websocketService.emitToUser(
      order.get('clientId').toString(),
      'order:created',
      parsed,
    );

    await this.websocketService.emitToUser(
      order.get('companyId').toString(),
      'order:created',
      parsed,
    );
  }
}
