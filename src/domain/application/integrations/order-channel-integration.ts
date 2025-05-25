import { Either } from '@/core/either';
import { AppError } from '@/core/errors/app-error';
import { Order } from '@/domain/enterprise/entities';

export interface CancelationReason {
  cancelCodeId: string;
  description: string;
}

export interface Reason {
  reason: string;
  cancellationCode: string;
}

export type Result<T = null> = Either<AppError, T>;

export abstract class OrderChannelIntegration {
  abstract getCompanyStatus(
    provider: string,
    merchantId: string,
  ): Promise<Result<any>>;

  abstract deleteInterruption(
    provider: string,
    merchantId: string,
    interruptionId: string,
  ): Promise<Result>;

  abstract confirmOrder(provider: string, order: Order): Promise<Result>;

  abstract startOrderPreparation(
    provider: string,
    order: Order,
  ): Promise<Result>;

  abstract markOrderReady(provider: string, order: Order): Promise<Result>;

  abstract dispatchOrder(provider: string, order: Order): Promise<Result>;

  abstract listCancellationReasons(
    provider: string,
    order: Order,
  ): Promise<Result<Array<CancelationReason>>>;

  abstract requestOrderCancellation(
    provider: string,
    order: Order,
    reason: Reason,
  ): Promise<Result>;

  abstract acceptDispute(
    provider: string,
    disputeId: string,
    data?: any,
  ): Promise<Result>;

  abstract rejectDispute(
    provider: string,
    disputeId: string,
    reason: string,
  ): Promise<Result>;

  abstract provideAlternativeDispute(
    provider: string,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<Result>;

  abstract editItem(
    provider: string,
    order: Order,
    itemId: string,
    data: any,
  ): Promise<Result>;

  abstract webhook(
    provider: string,
    headers: Record<string, string>,
    queryParams: Record<string, string>,
    body: any,
    rawBody: Buffer | undefined,
  ): Promise<Result<{ data: any; code: number; redirect?: string }>>;
}
