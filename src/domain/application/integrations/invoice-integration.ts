import { Order } from '@/domain/enterprise/entities';

export abstract class InvoiceIntegration {
  abstract createInvoice(order: Order): Promise<void>;
  abstract cancelInvoice(order: Order, reason: string): Promise<void>;
}
