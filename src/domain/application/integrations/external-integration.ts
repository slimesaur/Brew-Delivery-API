import { OrderProvider } from '@/domain/enterprise/entities';

export interface CancelationReason {
  cancelCodeId: string;
  description: string;
}

export interface Reason {
  reason: string;
  cancellationCode: string;
}

export abstract class ExternalIntegration {
  abstract getCompanyStatus(
    provider: OrderProvider,
    merchantId: string,
  ): Promise<any>;

  abstract deleteInterruption(
    provider: OrderProvider,
    merchantId: string,
    interruptionId: string,
  ): Promise<void>;

  abstract confirmOrder(
    provider: OrderProvider,
    orderId: string,
  ): Promise<void>;

  abstract startOrderPreparation(
    provider: OrderProvider,
    orderId: string,
  ): Promise<void>;

  abstract markOrderReady(
    provider: OrderProvider,
    orderId: string,
  ): Promise<void>;

  abstract dispatchOrder(
    provider: OrderProvider,
    orderId: string,
  ): Promise<void>;

  abstract listCancellationReasons(
    provider: OrderProvider,
    orderId: string,
  ): Promise<Array<CancelationReason>>;

  abstract requestOrderCancellation(
    provider: OrderProvider,
    orderId: string,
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
