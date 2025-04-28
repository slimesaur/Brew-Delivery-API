import { DomainEvents } from '@/core/events/domain-events';
import { EventHandler } from '@/core/events/event-handler';
import { OrderEventPendingEvent } from '@/domain/enterprise/events';
import { Injectable } from '@nestjs/common';

import { OrderEventNotification } from '../notifications';

@Injectable()
export class OnOrderEventPending implements EventHandler {
  constructor(private orderEventNotification: OrderEventNotification) {
    this.setupSubscriptions();
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.sendNewOrderEventNotification.bind(this),
      OrderEventPendingEvent.name,
    );
  }

  private async sendNewOrderEventNotification({
    event,
    order,
  }: OrderEventPendingEvent) {
    await this.orderEventNotification.notify(order, event);
  }
}
