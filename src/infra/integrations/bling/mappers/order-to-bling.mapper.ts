import { Order, OrderLine } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import { cpf, cnpj } from 'cpf-cnpj-validator';

import { Pedido } from '../dtos';

@Injectable()
export class OrderToBlingMapper {
  private readonly logger = new Logger(OrderToBlingMapper.name);

  mapOrderToPedido(
    order: Order,
    customerId: number,
    paymentId: number,
    sellerId: number,
    source: string,
  ): Pedido {
    try {
      const lines = order.get('lines')?.getItems() || [];

      this.logger.debug(`Mapping order ${order.id.toString()} to Bling format`);

      const blingOrder: Pedido = {
        data: order.get('createdAt').toISOString(),
        dataSaida: order.get('createdAt').toISOString(),
        dataPrevista: order.get('createdAt').toISOString(),
        contato: this.mapCustomerToContato(
          customerId,
          order.get('recipientDocument'),
        ),
        vendedor: {
          id: sellerId,
        },
        numeroPedidoCompra: order.get('displayId') || order.id.toString(),
        observacoes: order.get('deliveryInstructions') || undefined,
        observacoesInternas: `Order ID: ${order.id.toString()} | Status: ${order.get('status')}`,
        tributacao: {
          totalICMS: 0, // TODO: calcular impostos se necessário
          totalIPI: 0,
        },
        itens: lines.map((line) => this.mapOrderLineToItem(line, source)),
        parcelas: [this.createDefaultParcela(order, paymentId)],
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

  private mapCustomerToContato(
    id: number,
    document?: string,
  ): Pedido['contato'] {
    const data: Pedido['contato'] = {
      id: id,
    };

    if (document) {
      if (cpf.isValid(document)) {
        data.tipoPessoa = 'F';
        data.numeroDocumento = document;
      } else if (cnpj.isValid(document)) {
        data.tipoPessoa = 'J';
        data.numeroDocumento = document;
      }
    }

    return data;
  }

  private mapOrderLineToItem(
    line: OrderLine,
    source: string,
  ): Pedido['itens'][0] {
    const metadata = line.get('metadata') || {};
    const result = metadata[source] || {};

    return {
      codigo: line.get('sku') || undefined,
      unidade: 'UN',
      quantidade: line.get('quantity'),
      valor: line.get('unitPrice').float,
      descricao: line.get('name') || 'Produto',
      produto: {
        id: result.blingId,
      },
    };
  }

  private createDefaultParcela(
    order: Order,
    paymentId: number,
  ): Pedido['parcelas'][0] {
    return {
      dataVencimento: order.get('createdAt').toISOString(),
      valor: order.get('total').float,
      formaPagamento: {
        id: paymentId,
      },
    };
  }

  private mapDeliveryToTransporte(order: Order): Pedido['transporte'] {
    return {
      fretePorConta: 0 as const, // CIF - por conta do remetente
      frete: order.get('deliveryFee').float, // TODO: implementar cálculo de frete
      quantidadeVolumes: 1,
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
}
