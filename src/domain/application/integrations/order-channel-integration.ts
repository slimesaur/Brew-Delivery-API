import { Order } from '@/domain/enterprise/entities';

export interface CancelationReason {
  cancelCodeId: string;
  description: string;
}

export interface Reason {
  reason: string;
  cancellationCode: string;
}

export abstract class OrderChannelIntegration {
  abstract getCompanyStatus(provider: string, merchantId: string): Promise<any>;

  abstract deleteInterruption(
    provider: string,
    merchantId: string,
    interruptionId: string,
  ): Promise<void>;

  abstract confirmOrder(provider: string, order: Order): Promise<void>;

  abstract startOrderPreparation(provider: string, order: Order): Promise<void>;

  abstract markOrderReady(provider: string, order: Order): Promise<void>;

  abstract dispatchOrder(provider: string, order: Order): Promise<void>;

  abstract listCancellationReasons(
    provider: string,
    order: Order,
  ): Promise<Array<CancelationReason>>;

  abstract requestOrderCancellation(
    provider: string,
    order: Order,
    reason: Reason,
  ): Promise<void>;

  abstract acceptDispute(
    provider: string,
    disputeId: string,
    data?: any,
  ): Promise<void>;

  abstract rejectDispute(provider: string, disputeId: string): Promise<void>;

  abstract provideAlternativeDispute(
    provider: string,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<void>;

  abstract webhook(
    provider: string,
    headers: Record<string, string>,
    queryParams: Record<string, string>,
    body: any,
    rawBody: Buffer | undefined,
  ): Promise<{ data: any; code: number; redirect?: string }>;
}
