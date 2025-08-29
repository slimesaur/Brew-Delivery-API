import { Amount } from '@/core/entities/amount';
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

      const itemsTotal = this.calculateItemsTotal(order);
      const discountValue = this.calculateIfoodDiscount(order);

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
        itens: lines.map((line) => this.mapOrderLineToItem(line, source)),
        parcelas: [
          this.createDefaultParcela(itemsTotal, discountValue, paymentId),
        ],
        transporte: this.mapDeliveryToTransporte(order),
        desconto: {
          valor: discountValue.float,
          unidade: 'REAL',
        },
      };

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
    itemsTotal: Amount,
    discountValue: Amount,
    paymentId: number,
  ): Pedido['parcelas'][0] {
    const finalValue = new Amount();

    finalValue.add(itemsTotal).sub(discountValue);

    return {
      dataVencimento: new Date().toISOString(),
      valor: finalValue.float,
      formaPagamento: {
        id: paymentId,
      },
    };
  }

  private calculateItemsTotal(order: Order): Amount {
    const lines = order.get('lines')?.getItems() || [];

    const total = lines.reduce((total, line) => {
      const unitPrice = new Amount({ amount: line.get('unitPrice').float });

      unitPrice.mul(line.get('quantity'));

      return total.add(unitPrice);
    }, new Amount());

    total.add(order.get('deliveryFee'));

    return total;
  }

  private calculateIfoodDiscount(order: Order): Amount {
    if (order.get('provider') !== 'IFOOD') {
      return new Amount({ amount: order.get('discount').float });
    }

    const metadata = order.get('metadata');
    if (!metadata) {
      return new Amount();
    }

    const { type, benefits } = metadata as Record<string, any>;

    if (!(benefits && benefits.length)) {
      return new Amount();
    }

    const discount = new Amount();

    if (type === 'GROCERY') {
      (benefits as Array<any>).map((b) => {
        return b.sponsorships.map((s) => {
          if (s.liability === 'PARTNER') {
            discount.add({ amount: s.amount.amount });
          }
        });
      });
    } else {
      (benefits as Array<any>).map((b) => {
        return b.sponsorshipValues.map((s) => {
          if (s.name === 'MERCHANT') {
            discount.add({ amount: s.value });
          }
        });
      });
    }

    return discount;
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
