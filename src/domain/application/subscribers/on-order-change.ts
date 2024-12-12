import { DomainEvents } from '@/core/events/domain-events';
import { EventHandler } from '@/core/events/event-handler';
import { OrderChangeEvent } from '@/domain/enterprise/events';
import { Injectable } from '@nestjs/common';

import { OrderNotification } from '../notifications';

@Injectable()
export class OnOrderCreated implements EventHandler {
  constructor(private orderNotification: OrderNotification) {
    this.setupSubscriptions();
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.sendNewOrderNotification.bind(this),
      OrderChangeEvent.name,
    );
  }

  private async sendNewOrderNotification({ order }: OrderChangeEvent) {
    await this.orderNotification.notify(order);
  }
}
