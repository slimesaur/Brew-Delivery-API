import { Company, Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

import { DeliveryBy, IOpenDeliveryEvent, IOrderDetails } from '../dtos';

@Injectable()
export class OpenDeliveryOrderValidatorService {
  private readonly logger = new Logger(OpenDeliveryOrderValidatorService.name);

  /**
   * Validates and modifies the order according to provider-specific rules
   * Called AFTER creating the Order but BEFORE persisting
   */
  validateOrder(
    order: Order,
    _event: IOpenDeliveryEvent,
    orderDetails: IOrderDetails,
    _company: Company,
    integrationCode?: string,
  ): void {
    if (integrationCode === '99') {
      this.apply99FoodRules(order, orderDetails);
    }

    // Future rules for other providers can be added here
    // if (integrationCode === 'keeta') { ... }
  }

  private apply99FoodRules(order: Order, orderDetails: IOrderDetails): void {
    const deliveryBy = orderDetails.delivery?.deliveredBy;

    if (deliveryBy === DeliveryBy.MARKETPLACE) {
      this.logger.log(
        `99 Food MARKETPLACE delivery - marking all payments as FINISHED for order ${order.id}`,
      );

      order
        .get('payments')
        .getItems()
        .forEach((payment) => {
          payment.update({ status: 'FINISHED' });
        });
    }
  }
}
