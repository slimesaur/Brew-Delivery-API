import { Order } from '@/domain/enterprise/entities';

export enum OrderCompletionFeature {
  INVENTORY = 'inventory',
  ORDER = 'order',
  ACCOUNTS = 'accounts',
  INVOICE = 'invoice',
}

export interface OrderCompletionResult {
  success: boolean;
  order: Order;
  message?: string;
}

export abstract class OrderCompletionIntegration {
  abstract readonly code: string;
  abstract readonly features: OrderCompletionFeature[];

  abstract process(
    order: Order,
    feature: OrderCompletionFeature | OrderCompletionFeature[],
  ): Promise<OrderCompletionResult>;

  abstract cancel(
    order: Order,
    feature: OrderCompletionFeature | OrderCompletionFeature[],
    reason: string,
  ): Promise<OrderCompletionResult>;
}
