import { Order } from '@/domain/enterprise/entities';

export interface InventoryMovementResult {
  success: boolean;
  order: Order;
  message?: string;
}

export abstract class InventoryIntegration {
  abstract processOrder(order: Order): Promise<InventoryMovementResult>;
}
