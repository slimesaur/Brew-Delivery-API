import { BadFormattedError } from '@/core/errors';
import {
  InvoiceIntegration,
  InvoiceResult,
} from '@/domain/application/integrations';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { BlingOrderIntegration } from './bling/services';

@Injectable()
export class InvoiceIntegrationsService extends InvoiceIntegration {
  constructor(private blingOrders: BlingOrderIntegration) {
    super();
  }

  private getIntegration(name: string): InvoiceIntegration {
    switch (name) {
      case 'bling-orders':
        return this.blingOrders;
      default:
        throw new BadFormattedError(name, ['bling-orders']);
    }
  }

  async createInvoice(order: Order): Promise<InvoiceResult> {
    return this.getIntegration('bling-orders').createInvoice(order);
  }

  async cancelInvoice(order: Order, reason: string): Promise<InvoiceResult> {
    return this.getIntegration('bling-orders').cancelInvoice(order, reason);
  }
}
