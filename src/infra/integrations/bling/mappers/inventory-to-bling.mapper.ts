import { Order, OrderLine } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

import { EstoqueOperacao } from '../dtos';

@Injectable()
export class InventoryToBlingMapper {
  private readonly logger = new Logger(InventoryToBlingMapper.name);

  mapOrderLineToInventoryMovement(
    order: Order,
    line: OrderLine,
    depositId: number,
  ): EstoqueOperacao {
    const sku = line.get('sku');
    const displayId = order.get('displayId');
    const metadata = line.get('metadata') || {};
    const blingId = metadata.blingId || -1;

    const observationDate = order.get('createdAt') || new Date();
    const observations = `${displayId} - ${observationDate.toISOString().split('T')[0]}`;

    return {
      produto: {
        id: blingId,
        codigo: sku,
      },
      deposito: {
        id: depositId,
      },
      preco: line.get('unitPrice').float,
      operacao: 'S', // Saída
      quantidade: line.get('quantity'),
      observacoes: observations,
    };
  }

  mapBulkInventoryMovements(
    order: Order,
    lines: OrderLine[],
    depositId: number,
  ): EstoqueOperacao[] {
    const displayId = order.get('displayId');

    this.logger.debug(
      `Order ${displayId}: Mapping ${lines.length} items for inventory movement`,
    );

    return lines.map((line) => {
      return this.mapOrderLineToInventoryMovement(order, line, depositId);
    });
  }
}
