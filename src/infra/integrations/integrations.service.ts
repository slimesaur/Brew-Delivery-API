import { BadFormattedError } from '@/core/errors';
import {
  OrderChannelIntegration,
  Reason,
} from '@/domain/application/integrations';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { IFoodChannelIntegrations } from './ifood/services/ifood-channel-integrations.service';
import { LocalChannelIntegration } from './local/local-channel-integration.service';
import { OpenDeliveryChannelIntegrations } from './opendelivery/services/opendelivery-channel-integrations.service';

@Injectable()
export class IntegrationsService extends OrderChannelIntegration {
  constructor(
    private ifood: IFoodChannelIntegrations,
    private local: LocalChannelIntegration,
    private opendelivery: OpenDeliveryChannelIntegrations,
  ) {
    super();
  }

  private getIntegration(name: string): OrderChannelIntegration {
    switch (name.toUpperCase()) {
      case 'IFOOD':
        return this.ifood;

      case 'OPENDELIVERY':
        return this.opendelivery;

      case 'APP':
      case 'BACKOFFICE':
        return this.local;

      default:
        throw new BadFormattedError(name, [
          'IFOOD',
          'OPENDELIVERY',
          'APP',
          'BACKOFFICE',
        ]);
    }
  }

  async confirmOrder(provider: string, order: Order) {
    return this.getIntegration(provider).confirmOrder(provider, order);
  }

  async startOrderPreparation(provider: string, order: Order) {
    return this.getIntegration(provider).startOrderPreparation(provider, order);
  }

  async markOrderReady(provider: string, order: Order) {
    return this.getIntegration(provider).markOrderReady(provider, order);
  }

  async dispatchOrder(provider: string, order: Order) {
    return this.getIntegration(provider).dispatchOrder(provider, order);
  }

  async markOrderDelivered(provider: string, order: Order) {
    return this.getIntegration(provider).markOrderDelivered(provider, order);
  }

  async listCancellationReasons(provider: string, order: Order) {
    return this.getIntegration(provider).listCancellationReasons(
      provider,
      order,
    );
  }

  async requestOrderCancellation(
    provider: string,
    order: Order,
    reason: Reason,
  ) {
    return this.getIntegration(provider).requestOrderCancellation(
      provider,
      order,
      reason,
    );
  }

  async acceptDispute(provider: string, order: Order, disputeId: string) {
    return this.getIntegration(provider).acceptDispute(
      provider,
      order,
      disputeId,
    );
  }

  async rejectDispute(
    provider: string,
    order: Order,
    disputeId: string,
    reason: string,
  ) {
    return this.getIntegration(provider).rejectDispute(
      provider,
      order,
      disputeId,
      reason,
    );
  }

  async provideAlternativeDispute(
    provider: string,
    order: Order,
    disputeId: string,
    alternativeId: string,
    data: any,
  ) {
    return this.getIntegration(provider).provideAlternativeDispute(
      provider,
      order,
      disputeId,
      alternativeId,
      data,
    );
  }

  async editItem(provider: string, order: Order, itemId: string, data: any) {
    return this.getIntegration(provider).editItem(
      provider,
      order,
      itemId,
      data,
    );
  }

  webhook(
    provider: string,
    headers: Record<string, string>,
    queryParams: Record<string, string>,
    body: any,
    rawBody: Buffer | undefined,
  ) {
    return this.getIntegration(provider).webhook(
      provider,
      headers,
      queryParams,
      body,
      rawBody,
    );
  }
}
