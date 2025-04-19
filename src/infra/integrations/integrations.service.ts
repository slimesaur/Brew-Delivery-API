import { BadFormattedError } from '@/core/errors';
import {
  OrderChannelIntegration,
  CancelationReason,
  Reason,
} from '@/domain/application/integrations';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { IFoodChannelIntegrations } from './ifood/services/ifood-channel-integrations.service';

@Injectable()
export class IntegrationsService extends OrderChannelIntegration {
  constructor(private ifood: IFoodChannelIntegrations) {
    super();
  }

  private getIntegration(name: string): OrderChannelIntegration {
    switch (name) {
      case 'IFOOD':
        return this.ifood;

      default:
        throw new BadFormattedError(`Invalid integration name: ${name}`, {
          name,
        });
    }
  }

  async getCompanyStatus(provider: string, merchantId: string): Promise<any> {
    return this.getIntegration(provider).getCompanyStatus(provider, merchantId);
  }

  async deleteInterruption(
    provider: string,
    merchantId: string,
    interruptionId: string,
  ): Promise<void> {
    return this.getIntegration(provider).deleteInterruption(
      provider,
      merchantId,
      interruptionId,
    );
  }

  async confirmOrder(provider: string, order: Order): Promise<void> {
    return this.getIntegration(provider).confirmOrder(provider, order);
  }

  async startOrderPreparation(provider: string, order: Order): Promise<void> {
    return this.getIntegration(provider).startOrderPreparation(provider, order);
  }

  async markOrderReady(provider: string, order: Order): Promise<void> {
    return this.getIntegration(provider).markOrderReady(provider, order);
  }

  async dispatchOrder(provider: string, order: Order): Promise<void> {
    return this.getIntegration(provider).dispatchOrder(provider, order);
  }

  async listCancellationReasons(
    provider: string,
    order: Order,
  ): Promise<Array<CancelationReason>> {
    return this.getIntegration(provider).listCancellationReasons(
      provider,
      order,
    );
  }

  async requestOrderCancellation(
    provider: string,
    order: Order,
    reason: Reason,
  ): Promise<void> {
    return this.getIntegration(provider).requestOrderCancellation(
      provider,
      order,
      reason,
    );
  }

  async acceptDispute(provider: string, disputeId: string): Promise<void> {
    return this.getIntegration(provider).acceptDispute(provider, disputeId);
  }

  async rejectDispute(provider: string, disputeId: string): Promise<void> {
    return this.getIntegration(provider).rejectDispute(provider, disputeId);
  }

  async provideAlternativeDispute(
    provider: string,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<void> {
    return this.getIntegration(provider).provideAlternativeDispute(
      provider,
      disputeId,
      alternativeId,
      data,
    );
  }

  webhook(
    provider: string,
    headers: Record<string, string>,
    queryParams: Record<string, string>,
    body: any,
    rawBody: Buffer | undefined,
  ): Promise<{ data: any; code: number; redirect?: string }> {
    return this.getIntegration(provider).webhook(
      provider,
      headers,
      queryParams,
      body,
      rawBody,
    );
  }
}
