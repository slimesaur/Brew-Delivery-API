import {
  ExternalIntegration,
  CancelationReason,
  Reason,
} from '@/domain/application/integrations';
import { OrderProvider } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { IFoodIntegrations } from './ifood/services/ifood-integrations.service';

@Injectable()
export class IntegrationsService extends ExternalIntegration {
  constructor(private ifood: IFoodIntegrations) {
    super();
  }

  private getSerivce(provider: OrderProvider): ExternalIntegration | null {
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

  async confirmOrder(provider: OrderProvider, orderId: string): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.confirmOrder(provider, orderId);
  }

  async startOrderPreparation(
    provider: OrderProvider,
    orderId: string,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.startOrderPreparation(provider, orderId);
  }

  async markOrderReady(
    provider: OrderProvider,
    orderId: string,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.markOrderReady(provider, orderId);
  }

  async dispatchOrder(provider: OrderProvider, orderId: string): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.dispatchOrder(provider, orderId);
  }

  async listCancellationReasons(
    provider: OrderProvider,
    orderId: string,
  ): Promise<Array<CancelationReason>> {
    const service = this.getSerivce(provider);

    if (!service) return [];

    return service.listCancellationReasons(provider, orderId);
  }

  async requestOrderCancellation(
    provider: OrderProvider,
    orderId: string,
    reason: Reason,
  ): Promise<void> {
    const service = this.getSerivce(provider);

    if (!service) return;

    return service.requestOrderCancellation(provider, orderId, reason);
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
