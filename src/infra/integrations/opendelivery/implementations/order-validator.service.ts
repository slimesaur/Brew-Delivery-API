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

  private parseExtraInfo(extraInfo: string): Map<string, string> {
    const result = new Map<string, string>();
    if (!extraInfo) return result;

    const pairs = extraInfo.split(';');
    for (const pair of pairs) {
      const trimmed = pair.trim();
      const colonIndex = trimmed.indexOf(':');
      if (colonIndex > 0) {
        const key = trimmed.substring(0, colonIndex).trim().toLowerCase();
        const value = trimmed.substring(colonIndex + 1).trim();
        result.set(key, value);
      }
    }
    return result;
  }

  private apply99FoodRules(order: Order, orderDetails: IOrderDetails): void {
    const deliveryBy = orderDetails.delivery?.deliveredBy;

    if (orderDetails.extraInfo) {
      const extraInfoMap = this.parseExtraInfo(orderDetails.extraInfo);
      const raw = extraInfoMap.get('localizador');
      const localizador = raw?.includes(';')
        ? raw.split(';')[0].trim()
        : raw ?? undefined;

      if (localizador) {
        this.logger.log(
          `99 Food - setting localizer to ${localizador} for order ${order.id}`,
        );
        const metadata = order.get('metadata') || {};
        metadata.localizer = localizador;
        order.update({ localizer: localizador, metadata });
      }
    }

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
