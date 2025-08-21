import {
  OrderCompletionIntegration,
  OrderCompletionResult,
  OrderCompletionFeature,
} from '@/domain/application/integrations';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

import {
  BlingInventoryIntegration,
  BlingOrderIntegration,
  BlingInvoiceIntegration,
} from './bling/services';

@Injectable()
export class OrderCompletionIntegrationsService
  implements OrderCompletionIntegration
{
  private readonly logger = new Logger(OrderCompletionIntegrationsService.name);
  private readonly integrations: OrderCompletionIntegration[];

  constructor(
    private blingInventory: BlingInventoryIntegration,
    private blingOrder: BlingOrderIntegration,
    private blingNf: BlingInvoiceIntegration,
  ) {
    this.integrations = [this.blingInventory, this.blingOrder, this.blingNf];
  }

  public readonly code = 'manager';

  get features(): OrderCompletionFeature[] {
    const allFeatures = new Set<OrderCompletionFeature>();
    for (const integration of this.integrations) {
      integration.features.forEach((feature) => allFeatures.add(feature));
    }
    return Array.from(allFeatures);
  }

  async process(
    order: Order,
    feature: OrderCompletionFeature | OrderCompletionFeature[],
  ): Promise<OrderCompletionResult> {
    const displayId = order.get('displayId');

    this.logger.log(`Order ${displayId}: Processing feature ${feature}`);

    const supportedIntegrations = this.getIntegrations(feature);

    if (supportedIntegrations.length === 0) {
      const message = `Nenhuma integração suporta a feature ${feature}`;
      this.logger.warn(`Order ${displayId}: ${message}`);
      return {
        success: false,
        order,
        message,
      };
    }

    let lastError: Error | null = null;
    let hasSuccess = false;
    let updatedOrder = order;

    for await (const integration of supportedIntegrations) {
      try {
        this.logger.debug(
          `Order ${displayId}: Processing ${feature} with ${integration.constructor.name}`,
        );

        const result = await integration.process(updatedOrder, feature);

        if (!result.success) {
          lastError = new Error(result.message || 'Integration failed');
          this.logger.warn(
            `Order ${displayId}: ${integration.constructor.name} failed: ${result.message}`,
          );
          continue;
        }

        updatedOrder = result.order;
        hasSuccess = true;

        this.logger.debug(
          `Order ${displayId}: ${integration.constructor.name} succeeded`,
        );
      } catch (error) {
        lastError = error as Error;
        this.logger.error(
          `Order ${displayId}: Error in ${integration.constructor.name}: ${error}`,
        );
      }
    }

    if (!hasSuccess && lastError) {
      return {
        success: false,
        order: updatedOrder,
        message: lastError.message,
      };
    }

    this.logger.log(
      `Order ${displayId}: Feature ${feature} processed successfully`,
    );
    return {
      success: true,
      order: updatedOrder,
      message: `Feature ${feature} processada com sucesso`,
    };
  }

  async cancel(
    order: Order,
    feature: OrderCompletionFeature | OrderCompletionFeature[],
    reason: string,
  ): Promise<OrderCompletionResult> {
    const displayId = order.get('displayId');
    this.logger.log(
      `Order ${displayId}: Cancelling feature ${feature} with reason: ${reason}`,
    );

    const supportedIntegrations = this.getIntegrations(feature);

    if (supportedIntegrations.length === 0) {
      const message = `Nenhuma integração suporta a feature ${feature}`;
      this.logger.warn(`Order ${displayId}: ${message}`);
      return {
        success: false,
        order,
        message,
      };
    }

    let updatedOrder = order;
    const errors: string[] = [];

    // Execute em ordem reversa para desfazer operações
    for await (const integration of supportedIntegrations.reverse()) {
      try {
        this.logger.debug(
          `Order ${displayId}: Cancelling ${feature} with ${integration.constructor.name}`,
        );

        const result = await integration.cancel(updatedOrder, feature, reason);
        updatedOrder = result.order;

        if (!result.success) {
          errors.push(`${integration.constructor.name}: ${result.message}`);
        }
      } catch (error) {
        errors.push(`${integration.constructor.name}: ${error}`);
        this.logger.error(
          `Order ${displayId}: Error cancelling in ${integration.constructor.name}: ${error}`,
        );
      }
    }

    const success = errors.length === 0;
    const message = success
      ? `Feature ${feature} cancelada com sucesso`
      : `Erros ao cancelar: ${errors.join(', ')}`;

    this.logger.log(`Order ${displayId}: Cancel result: ${message}`);

    return {
      success,
      order: updatedOrder,
      message,
    };
  }

  private getIntegrations(
    feature: OrderCompletionFeature | OrderCompletionFeature[],
  ) {
    const features = Array.isArray(feature) ? feature : [feature];

    return this.integrations.filter((integration) =>
      integration.features.find((f) => features.includes(f)),
    );
  }
}
