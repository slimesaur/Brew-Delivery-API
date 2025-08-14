import { Order } from '@/domain/enterprise/entities';

export interface InvoiceResult {
  success: boolean;
  order: Order;
  message?: string;
}

export abstract class InvoiceIntegration {
  abstract createInvoice(order: Order): Promise<InvoiceResult>;
  abstract cancelInvoice(order: Order, reason: string): Promise<InvoiceResult>;
}
