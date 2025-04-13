import {
  OrderChannelIntegration,
  CancelationReason,
  Reason,
} from '@/domain/application/integrations';
import { Order, OrderProvider } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { IFoodChannelIntegrations } from './ifood/services/ifood-channel-integrations.service';

@Injectable()
export class IntegrationsService extends OrderChannelIntegration {
  constructor(private ifood: IFoodChannelIntegrations) {
    super();
  }

  private getSerivce(provider: OrderProvider): OrderChannelIntegration | null {
    if (provider === 'IFOOD') return this.ifood;

    return null;
  }

  async getCompanyStatus(
    provider: OrderProvider,
    merchantId: string,
  ): Promise<any> {
    const service = this.getSerivce(provider);

    if (!service) return null;

    return service.getCompanyStatus(provider, merchantId);
  }

  async deleteInterruption(
    provider: OrderProvider,
    merchantId: string,
    interruptionId: string,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.deleteInterruption(provider, merchantId, interruptionId);
  }

  async confirmOrder(provider: OrderProvider, order: Order): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.confirmOrder(provider, order);
  }

  async startOrderPreparation(
    provider: OrderProvider,
    order: Order,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.startOrderPreparation(provider, order);
  }

  async markOrderReady(provider: OrderProvider, order: Order): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.markOrderReady(provider, order);
  }

  async dispatchOrder(provider: OrderProvider, order: Order): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.dispatchOrder(provider, order);
  }

  async listCancellationReasons(
    provider: OrderProvider,
    order: Order,
  ): Promise<Array<CancelationReason>> {
    const service = this.getSerivce(provider);

    if (!service) return [];

    return service.listCancellationReasons(provider, order);
  }

  async requestOrderCancellation(
    provider: OrderProvider,
    order: Order,
    reason: Reason,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.requestOrderCancellation(provider, order, reason);
  }

  async acceptDispute(
    provider: OrderProvider,
    disputeId: string,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.acceptDispute(provider, disputeId);
  }

  async rejectDispute(
    provider: OrderProvider,
    disputeId: string,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.rejectDispute(provider, disputeId);
  }

  async provideAlternativeDispute(
    provider: OrderProvider,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.provideAlternativeDispute(
      provider,
      disputeId,
      alternativeId,
      data,
    );
  }
}
