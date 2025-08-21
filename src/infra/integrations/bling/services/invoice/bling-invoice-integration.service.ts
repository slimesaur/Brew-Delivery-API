import { AppError } from '@/core/errors/app-error';
import {
  OrderCompletionIntegration,
  OrderCompletionResult,
  OrderCompletionFeature,
} from '@/domain/application/integrations';
import { MetadataRepository } from '@/domain/application/repositories';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { BlingService } from '../../auth/bling.service';
import { METADATA_KEY_INVOICE, METADATA_PROVIDER } from '../../dtos';
import {
  BlingAuthenticationError,
  BlingConfigurationError,
} from '../../errors';
import { OrderToBlingMapper } from '../../mappers';
import { BlingUserService } from '../bling-user.service';

@Injectable()
export class BlingInvoiceIntegration implements OrderCompletionIntegration {
  private readonly logger = new Logger(BlingInvoiceIntegration.name);
  private readonly api: AxiosInstance;
  readonly features = [OrderCompletionFeature.INVOICE];
  readonly code = 'bling:invoice';

  constructor(
    private blingService: BlingService,
    private orderMapper: OrderToBlingMapper,
    private metadataRepository: MetadataRepository,
    private blingUserService: BlingUserService,
  ) {
    this.api = this.blingService.api;
  }

  async process(
    order: Order,
    feature: OrderCompletionFeature,
  ): Promise<OrderCompletionResult> {
    if (!this.features.includes(feature)) {
      return {
        success: false,
        order,
        message: `Feature ${feature} não suportada por esta integração`,
      };
    }
    try {
      const { payment, seller } = await this.getConfigs(
        order.get('companyId').toString(),
      );

      if (payment.id === -1 || seller.id === -1)
        throw new BlingConfigurationError();

      const token = await this.blingService.getOrdersToken(
        order.get('companyId')!.toString(),
      );

      if (!token.token) {
        throw new BlingAuthenticationError('invoice');
      }

      const blingCustomerId =
        await this.blingUserService.getOrCreateBlingCustomer(order, this.code);

      if (!order.get('invoiceId')) {
        // Fetch Bling product IDs for order lines based on SKU
        await this.fetchAndSetBlingProductIds(order);

        const blingOrder = this.orderMapper.mapOrderToPedido(
          order,
          blingCustomerId,
          payment.id,
          seller.id,
          this.code,
        );

        const displayId = order.get('displayId');
        this.logger.log(`Order ${displayId}: Creating invoice in Bling`);

        const uri = this.blingService.getPath('ORDERS', {});

        const response = await this.api.post(uri, blingOrder, {
          headers: {
            Authorization: `Bearer ${token.token}`,
            'Content-Type': 'application/json',
          },
        });

        this.logger.log(
          `Order ${order.get('displayId')}: Invoice created in Bling with ID: ${response.data.id}`,
        );

        order.update({
          invoiceId: response.data.id,
          invoiceStatus: 'PROCESSING',
        });
      }

      if (
        order.get('invoiceStatus') === 'PROCESSING' &&
        feature === OrderCompletionFeature.INVOICE
      ) {
        const invoiceLaunched = await this.launchNf(
          Number(order.get('invoiceId')!),
          token.token,
        );

        if (invoiceLaunched) {
          const metadata = order.get('metadata') || {};
          const result = metadata[this.code] || {};

          result.invoiceId = invoiceLaunched;
          metadata[this.code] = result;

          order.update({
            invoiceStatus: 'ISSUED',
            invoiceIssuedAt: new Date(),
            metadata,
          });

          this.logger.log(
            `Order ${order.get('displayId')}: Invoice status updated to ISSUED (Bling ID: ${order.get('invoiceId')!})`,
          );
        }
      }

      return {
        success: true,
        order,
        message: 'Nota fiscal emitida com sucesso',
      };
    } catch (error) {
      let message: string;
      if (error instanceof AppError) {
        message = error.message;
      } else {
        this.logger.error(
          `Error creating order ${order.get('displayId')} in Bling: ${error}`,
        );

        if (axios.isAxiosError(error)) {
          const status = error.status || 500;

          this.logger.error(
            `${order.get('displayId')}: ${status} - ${JSON.stringify(error.response?.data || {})}`,
          );

          message = `${status}: ${error.response?.data?.message || error.message}`;
        } else {
          message = 'Failed to create order in Bling';
        }
      }

      const metadata = order.get('metadata') || {};

      const result = metadata[this.code];

      result.error = message;

      order.update({
        invoiceStatus: 'ERROR',
        metadata: {
          ...metadata,
          [this.code]: result,
        },
      });

      return {
        success: false,
        order,
        message,
      };
    }
  }

  async cancel(
    order: Order,
    feature: OrderCompletionFeature,
    reason: string,
  ): Promise<OrderCompletionResult> {
    if (!this.features.includes(feature)) {
      return {
        success: false,
        order,
        message: `Feature ${feature} não suportada por esta integração`,
      };
    }
    const displayId = order.get('displayId');

    try {
      // TODO: Implementar cancelamento de nota fiscal no Bling
      this.logger.log(
        `Order ${displayId}: Cancelling invoice with reason: ${reason}`,
      );

      order.update({
        invoiceStatus: 'CANCELLED',
        metadata: {
          ...order.get('metadata'),
          invoice_cancelled_at: new Date().toISOString(),
          invoice_cancellation_reason: reason,
        },
      });

      return {
        success: true,
        order,
        message: 'Nota fiscal cancelada com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `Order ${displayId}: Error cancelling invoice: ${error}`,
      );

      return {
        success: false,
        order,
        message: 'Erro ao cancelar nota fiscal',
      };
    }
  }

  private async launchNf(blingOrderId: number, token: string): Promise<string> {
    try {
      this.logger.log(`Bling order ${blingOrderId}: Launching nf`);

      const uri = this.blingService.getPath('LAUNCH_INVOICE', {
        idPedidoVenda: blingOrderId,
      });

      const { data } = await this.api.post(
        uri,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        },
      );

      this.logger.log(
        `Bling order ${blingOrderId}: Accounts launched successfully`,
      );

      return data.idNotaFiscal;
    } catch (error) {
      this.logger.error(
        `Bling order ${blingOrderId}: Error launching accounts: ${error}`,
      );

      if (axios.isAxiosError(error)) {
        const status = error.status || 500;
        this.logger.error(
          `Bling order ${blingOrderId}: Accounts launch error - Status ${status}: ${JSON.stringify(error.response?.data || {})}`,
        );
      }

      return '';
    }
  }

  private async fetchAndSetBlingProductIds(order: Order): Promise<void> {
    try {
      const lines = order.get('lines')?.getItems() || [];
      const companyId = order.get('companyId').toString();

      const skus = lines
        .map((line) => line.get('sku'))
        .filter((sku): sku is string => !!sku);

      if (!skus.length) {
        this.logger.warn(
          `Order ${order.get('displayId')}: No SKUs found in order lines`,
        );
        return;
      }

      const productsResponse = await this.blingService.getProducts(
        companyId,
        'orders',
        { sku: skus },
      );

      for (const line of lines) {
        const sku = line.get('sku');
        const blingProduct = sku
          ? productsResponse.find((p) => p.sku === sku || p.name === sku)
          : undefined;

        const metadata = line.get('metadata') || {};
        const result = metadata[this.code] || {};

        if (blingProduct) {
          result.blingId = blingProduct.id;
          this.logger.debug(
            `Order ${order.get('displayId')}: Mapped SKU ${sku} to Bling ID ${blingProduct.id}`,
          );
        } else {
          this.logger.warn(
            `Order ${order.get('displayId')}: No Bling product found for SKU ${sku}`,
          );
        }

        metadata[this.code] = result;

        line.update({ metadata });
      }
    } catch (error) {
      this.logger.error(
        `Order ${order.get('displayId')}: Error fetching Bling product IDs: ${error}`,
      );
    }
  }

  private async getConfigs(companyId: string) {
    try {
      const metadatas = await this.metadataRepository.find(
        METADATA_KEY_INVOICE,
        METADATA_PROVIDER,
        { company: companyId },
      );

      if (!metadatas.length) throw new Error('Not found valid configs');

      const metadata = metadatas[0];

      const meta = metadata.get('meta') || {};

      return {
        seller: {
          id: meta?.sellerId || -1,
          name: meta?.sellerName || '',
        },
        payment: {
          id: meta?.paymentId || -1,
          name: meta?.paymentName || '',
        },
      };
    } catch (error) {
      this.logger.error(`Error getting configs: ${error}`);
      return {
        seller: { id: -1, name: '' },
        payment: { id: -1, name: '' },
      };
    }
  }
}
