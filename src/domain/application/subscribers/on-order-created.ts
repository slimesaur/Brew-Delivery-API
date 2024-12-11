import { DomainEvents } from '@/core/events/domain-events';
import { EventHandler } from '@/core/events/event-handler';
import { OrderCreatedEvent } from '@/domain/enterprise/events';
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
      OrderCreatedEvent.name,
    );
  }

  private async sendNewOrderNotification({ order }: OrderCreatedEvent) {
    await this.orderNotification.notify(order);
  }
}
