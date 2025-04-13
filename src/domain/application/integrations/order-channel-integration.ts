import { Order, OrderProvider } from '@/domain/enterprise/entities';

export interface CancelationReason {
  cancelCodeId: string;
  description: string;
}

export interface Reason {
  reason: string;
  cancellationCode: string;
}

export abstract class OrderChannelIntegration {
  abstract getCompanyStatus(
    provider: OrderProvider,
    merchantId: string,
  ): Promise<any>;

  abstract deleteInterruption(
    provider: OrderProvider,
    merchantId: string,
    interruptionId: string,
  ): Promise<void>;

  abstract confirmOrder(provider: OrderProvider, order: Order): Promise<void>;

  abstract startOrderPreparation(
    provider: OrderProvider,
    order: Order,
  ): Promise<void>;

  abstract markOrderReady(provider: OrderProvider, order: Order): Promise<void>;

  abstract dispatchOrder(provider: OrderProvider, order: Order): Promise<void>;

  abstract listCancellationReasons(
    provider: OrderProvider,
    order: Order,
  ): Promise<Array<CancelationReason>>;

  abstract requestOrderCancellation(
    provider: OrderProvider,
    order: Order,
    reason: Reason,
  ): Promise<void>;

  abstract acceptDispute(
    provider: OrderProvider,
    disputeId: string,
  ): Promise<void>;

  abstract rejectDispute(
    provider: OrderProvider,
    disputeId: string,
  ): Promise<void>;

  abstract provideAlternativeDispute(
    provider: OrderProvider,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<void>;
}
