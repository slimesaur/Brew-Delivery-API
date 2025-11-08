import { DomainEvents } from '@/core/events/domain-events';
import { EventHandler } from '@/core/events/event-handler';
import { OrderChangeEvent } from '@/domain/enterprise/events';
import { Injectable, Logger } from '@nestjs/common';

import { DeliveryService } from '../delivery';
import { CompaniesRepository, OrdersRepository } from '../repositories';

@Injectable()
export class OnOrderStatusChange implements EventHandler {
  private readonly logger = new Logger(OnOrderStatusChange.name);

  constructor(
    private delivery: DeliveryService,
    private companiesRepository: CompaniesRepository,
    private ordersRepository: OrdersRepository,
  ) {
    this.setupSubscriptions();
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.sendNewOrderNotification.bind(this),
      OrderChangeEvent.name,
    );
  }

  private async sendNewOrderNotification({ order }: OrderChangeEvent) {
    if (['APPROVED', 'DELIVERING'].includes(order.get('status'))) {
      const deliveryType = order.get('deliveryType');
      const isNonDeliveryOrder =
        deliveryType === 'TAKEOUT' ||
        deliveryType === 'DINE_IN' ||
        deliveryType === 'INDOOR';

      if (isNonDeliveryOrder) {
        this.logger.log(
          `Skipping delivery request for ${deliveryType} order: ${order.id.toString()}`,
        );
        return;
      }

      const company = await this.companiesRepository.findById(
        order.get('companyId').toString(),
      );

      if (company) {
        const toUpdate = await this.delivery.request(order, company);

        await this.ordersRepository.save(toUpdate);
      } else {
        this.logger.warn(
          `Company not found to create delivery, ${order.toJSON()}`,
        );
      }
    }
  }
}
