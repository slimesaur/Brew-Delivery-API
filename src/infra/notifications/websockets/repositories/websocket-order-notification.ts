import { OrderNotification } from '@/domain/application/notifications';
import { OrderPresenter } from '@/domain/application/presenters';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { WebSocketService } from '../websocket.service';

@Injectable()
export class WebSocketOrderNotification extends OrderNotification {
  constructor(private readonly websocketService: WebSocketService) {
    super();
  }
  async notify(order: Order): Promise<void> {
    const parsed = OrderPresenter.Presenter.serialize(order);

    const client = order.get('clientId');

    if (client)
      await this.websocketService.emitToUser(
        client.toString(),
        'order',
        parsed,
      );

    await this.websocketService.emitToCompany(
      order.get('companyId').toString(),
      'order',
      parsed,
    );
  }
}
