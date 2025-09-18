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
    const features = Array.isArray(feature) ? feature : [feature];
    try {
      const { payment, seller, blingId } = await this.getConfigs(
        order.get('companyId').toString(),
      );

      // Use Bling ID from config as the metadata key
      const metadataKey = blingId ? `bling:${blingId}` : this.code;

      if (payment.id === -1 || seller.id === -1) {
        order.addEvent({
          code: 'BLING_INVOICE_CONFIG_ERROR',
          name: 'Bling Configuration Error',
          description: 'Invalid payment or seller configuration',
          processed: true,
          metadata: {
            paymentId: payment.id,
            sellerId: seller.id,
            timestamp: new Date().toISOString(),
          },
        });
        throw new BlingConfigurationError();
      }

      const token = await this.blingService.getInvoiceToken(
        order.get('companyId')!.toString(),
      );

      if (!token.token) {
        order.addEvent({
          code: 'BLING_INVOICE_AUTH_ERROR',
          name: 'Bling Authentication Error',
          description:
            'Failed to authenticate with Bling for invoice operations',
          processed: true,
          metadata: {
            timestamp: new Date().toISOString(),
          },
        });
        throw new BlingAuthenticationError('invoice');
      }

      const blingCustomerId =
        await this.blingUserService.getOrCreateBlingCustomer(
          order,
          metadataKey,
        );

      const metadata = order.get('metadata') || {};
      const result = metadata[metadataKey] || {};

      if (result.id && !order.get('invoiceId')) {
        order.update({ invoiceId: String(result.id) });
      }

      if (!order.get('invoiceId')) {
        // Fetch Bling product IDs for order lines based on SKU

        await this.fetchAndSetBlingProductIds(order);

        const blingOrder = this.orderMapper.mapOrderToPedido(
          order,
          blingCustomerId,
          payment.id,
          seller.id,
          metadataKey,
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
          `Order ${order.get('displayId')}: Invoice created in Bling with ID: ${response.data.data.id}`,
        );

        result.id = response.data.data.id;

        // Add success event
        order.addEvent({
          code: 'BLING_INVOICE_CREATE_SUCCESS',
          name: 'Invoice created in Bling',
          description: `Invoice created successfully with ID: ${response.data.data.id}`,
          processed: true,
          metadata: {
            payload: blingOrder,
            url: uri,
            invoiceId: response.data.id,
            timestamp: new Date().toISOString(),
          },
        });

        result.id = response.data.data.id;
        metadata[metadataKey] = result;

        order.update({
          invoiceId: String(response.data.data.id),
          invoiceStatus: 'PROCESSING',
          metadata: metadata,
        });
      }

      if (
        order.get('invoiceStatus') === 'PROCESSING' &&
        features.includes(OrderCompletionFeature.INVOICE)
      ) {
        const invoiceLaunched = await this.launchNf(
          Number(order.get('invoiceId')!),
          token.token,
          order,
        );

        if (invoiceLaunched) {
          const metadata = order.get('metadata') || {};
          const result = metadata[metadataKey] || {};

          result.invoiceId = invoiceLaunched;
          metadata[metadataKey] = result;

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
      const { event, message } = this.blingService.tryError(error);

      if (event)
        order.addEvent({
          ...event,
          name: 'Error creating invoice in Bling',
          code: 'BLING_INVOICE_CREATE_ERROR',
        });

      const metadata = order.get('metadata') || {};

      // Use the same metadata key as in the try block
      const { blingId } = await this.getConfigs(
        order.get('companyId').toString(),
      );
      const metadataKey = blingId ? `bling:${blingId}` : this.code;

      const result = metadata[metadataKey] || {};

      result.error = message;

      order.update({
        invoiceStatus: 'ERROR',
        metadata: {
          ...metadata,
          [metadataKey]: result,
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

  private async launchNf(
    blingOrderId: number,
    token: string,
    order: Order,
  ): Promise<string> {
    try {
      this.logger.log(`Bling order ${blingOrderId}: Launching nf`);

      const uri = this.blingService.getPath('LAUNCH_INVOICE', {
        idPedidoVenda: blingOrderId,
      });

      const payload = {};

      const { data } = await this.api.post(uri, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      this.logger.log(
        `Bling order ${blingOrderId}: Invoice launched successfully`,
      );

      order.addEvent({
        code: 'BLING_INVOICE_LAUNCH_SUCCESS',
        name: 'Invoice launched in Bling',
        description: `Invoice launched successfully with ID: ${data.idNotaFiscal}`,
        processed: true,
        metadata: {
          payload,
          url: uri,
          invoiceId: data.idNotaFiscal,
          blingOrderId,
          timestamp: new Date().toISOString(),
        },
      });

      return data.idNotaFiscal;
    } catch (error) {
      const { event } = this.blingService.tryError(error);

      if (event) {
        order.addEvent({
          ...event,
          name: 'Error launching invoice in Bling',
          code: 'BLING_INVOICE_LAUNCH_ERROR',
        });
      }

      return '';
    }
  }

  private async fetchAndSetBlingProductIds(order: Order): Promise<void> {
    try {
      const lines = order.get('lines')?.getItems() || [];
      const companyId = order.get('companyId').toString();

      // Get the metadata key from config
      const { blingId } = await this.getConfigs(companyId);
      const metadataKey = blingId ? `bling:${blingId}` : this.code;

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
        const result = metadata[metadataKey] || {};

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

        metadata[metadataKey] = result;

        line.update({ metadata });
      }
    } catch (error) {
      const { event, message } = this.blingService.tryError(error);

      if (event) {
        order.addEvent({
          ...event,
          name: 'Error fetching products in Bling',
          code: 'BLING_INVOICE_FETCHING_PRODUCTS_ERROR',
        });
      }

      this.logger.error(
        `Order ${order.get('displayId')}: Error fetching Bling product IDs: ${message}`,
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
        blingId: meta?.blingId || this.code,
      };
    } catch (error) {
      this.logger.error(`Error getting configs: ${error}`);
      return {
        seller: { id: -1, name: '' },
        payment: { id: -1, name: '' },
        blingId: this.code,
      };
    }
  }
}
