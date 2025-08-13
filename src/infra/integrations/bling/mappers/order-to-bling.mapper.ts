import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

import { Pedido } from '../dtos';

@Injectable()
export class OrderToBlingMapper {
  private readonly logger = new Logger(OrderToBlingMapper.name);

  mapOrderToPedido(order: Order): Pedido {
    try {
      const lines = order.get('lines')?.getItems() || [];
      const payments = order.get('payments')?.getItems() || [];

      this.logger.debug(`Mapping order ${order.id.toString()} to Bling format`);

      const blingOrder: Pedido = {
        data: order.get('createdAt').toISOString().split('T')[0],
        dataSaida: order.get('createdAt').toISOString().split('T')[0],
        dataPrevista: this.calculateDeliveryDate(order),
        contato: this.mapCustomerToContato(),
        numeroPedidoCompra: order.get('displayId') || order.id.toString(),
        observacoes: order.get('deliveryInstructions') || undefined,
        observacoesInternas: `Order ID: ${order.id.toString()} | Status: ${order.get('status')}`,
        tributacao: {
          totalICMS: 0, // TODO: calcular impostos se necessário
          totalIPI: 0,
        },
        itens: lines.map((line) => this.mapOrderLineToItem(line)),
        parcelas:
          payments.length > 0
            ? payments.map((payment) => this.mapPaymentToParcela(payment))
            : [this.createDefaultParcela(order)],
      };

      // Adicionar transporte se necessário
      if (order.get('deliveryStatus')) {
        blingOrder.transporte = this.mapDeliveryToTransporte(order);
      }

      // Adicionar desconto se houver
      const discount = order.get('total'); // Usando total como placeholder
      if (discount && discount.float > 0) {
        blingOrder.desconto = {
          valor: discount.float,
          unidade: 'REAL',
        };
      }

      return blingOrder;
    } catch (error) {
      this.logger.error(`Error mapping order to Bling format: ${error}`);
      throw new Error(`Failed to map order to Bling format: ${error}`);
    }
  }

  private mapCustomerToContato() {
    return {
      id: 1,
      tipoPessoa: 'F' as const,
      numeroDocumento: '00000000000',
    };
  }

  private mapOrderLineToItem(line: any) {
    return {
      codigo: line.get('productCode') || undefined,
      unidade: line.get('unit') || 'UN',
      quantidade: line.get('quantity'),
      valor: line.get('price').float,
      descricao: line.get('productName') || 'Produto',
      descricaoDetalhada: line.get('observations') || undefined,
      produto: {
        id: line.get('productId')?.toValue() || undefined,
      },
      desconto: line.get('discount')?.float || undefined,
    };
  }

  private mapPaymentToParcela(payment: any) {
    return {
      id: payment.get('id')?.toValue() || 1,
      dataVencimento:
        payment.get('dueDate')?.toISOString().split('T')[0] ||
        new Date().toISOString().split('T')[0],
      valor: payment.get('amount').float,
      observacoes: payment.get('observations') || undefined,
      formaPagamento: {
        id: this.mapPaymentMethod(payment.get('method')),
      },
    };
  }

  private createDefaultParcela(order: Order) {
    return {
      id: 1,
      dataVencimento: new Date().toISOString().split('T')[0],
      valor: order.get('total').float,
      formaPagamento: {
        id: 1, // Forma de pagamento padrão
      },
    };
  }

  private mapDeliveryToTransporte(order: Order) {
    return {
      fretePorConta: 0 as const, // CIF - por conta do remetente
      frete: 0, // TODO: implementar cálculo de frete
      quantidadeVolumes: 1,
      pesoBruto: this.calculateTotalWeight(order),
      prazoEntrega: 1, // dias
      contato: {
        name: order.get('recipientName') || 'Cliente',
      },
      etiqueta: {
        nome: order.get('recipientName'),
        endereco: order.get('deliveryAddress'),
        numero: order.get('deliveryNumber'),
        complemento: order.get('deliveryComplement') || undefined,
        municipio: order.get('deliveryCity'),
        uf: order.get('deliveryState'),
        cep: order.get('deliveryPostalCode'),
        bairro: order.get('deliveryNeighborhood'),
      },
    };
  }

  private calculateDeliveryDate(order: Order): string {
    const baseDate = order.get('createdAt');
    const deliveryDate = new Date(baseDate);

    // Adicionar dias para entrega baseado no status
    const deliveryStatus = order.get('deliveryStatus');
    const additionalDays = deliveryStatus ? 1 : 0;

    deliveryDate.setDate(deliveryDate.getDate() + additionalDays);

    return deliveryDate.toISOString().split('T')[0];
  }

  private calculateTotalWeight(order: Order): number {
    const lines = order.get('lines')?.getItems() || [];

    return lines.reduce((total, line) => {
      const weight = 0.5; // peso padrão se não especificado
      const quantity = line.get('quantity');
      return total + weight * quantity;
    }, 0);
  }

  private mapPaymentMethod(method: string): number {
    // Mapeamento de métodos de pagamento para IDs do Bling
    const paymentMethods: Record<string, number> = {
      CREDIT_CARD: 1,
      DEBIT_CARD: 2,
      PIX: 3,
      CASH: 4,
      BANK_TRANSFER: 5,
    };

    return paymentMethods[method] || 1; // Padrão para cartão de crédito
  }
}
