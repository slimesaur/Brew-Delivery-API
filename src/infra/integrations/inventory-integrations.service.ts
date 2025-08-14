import { BadFormattedError } from '@/core/errors';
import {
  InventoryIntegration,
  InventoryMovementResult,
} from '@/domain/application/integrations';
import { Order } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';

import { BlingInventoryIntegration } from './bling/services';

@Injectable()
export class InventoryIntegrationsService extends InventoryIntegration {
  constructor(private blingInventory: BlingInventoryIntegration) {
    super();
  }

  private getIntegration(name: string): InventoryIntegration {
    switch (name) {
      case 'bling-inventory':
        return this.blingInventory;
      default:
        throw new BadFormattedError(name, ['bling-inventory']);
    }
  }

  async processOrder(order: Order): Promise<InventoryMovementResult> {
    return this.getIntegration('bling-inventory').processOrder(order);
  }
}
