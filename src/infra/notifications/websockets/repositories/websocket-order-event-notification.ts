import { OrderEventNotification } from '@/domain/application/notifications';
import { OrderEventPresenter } from '@/domain/application/presenters';
import { Order, OrderEvent } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { WebSocketService } from '../websocket.service';

@Injectable()
export class WebSocketOrderEventNotification extends OrderEventNotification {
  constructor(private readonly websocketService: WebSocketService) {
    super();
  }
  async notify(order: Order, event: OrderEvent): Promise<void> {
    const parsed = OrderEventPresenter.Presenter.serialize(event);

    const client = order.get('clientId');

    if (client)
      await this.websocketService.emitToUser(
        client.toString(),
        'order:event',
        parsed,
      );

    await this.websocketService.emitToCompany(
      order.get('companyId').toString(),
      'order:event',
      parsed,
    );
  }
}
