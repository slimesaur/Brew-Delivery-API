import {
  OrderCompletionIntegration,
  OrderCompletionResult,
  OrderCompletionFeature,
} from '@/domain/application/integrations';
import { MetadataRepository } from '@/domain/application/repositories';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import { AxiosInstance } from 'axios';

import { BlingService } from '../../auth/bling.service';
import { METADATA_KEY_INVOICE, METADATA_PROVIDER } from '../../dtos';
import { BlingOrderService } from '../bling-order.service';

@Injectable()
export class BlingInvoiceIntegration implements OrderCompletionIntegration {
  private readonly logger = new Logger(BlingInvoiceIntegration.name);
  private readonly api: AxiosInstance;
  readonly features = [OrderCompletionFeature.INVOICE];
  readonly code = 'bling:invoice';

  constructor(
    private blingService: BlingService,
    private metadataRepository: MetadataRepository,
    private blingOrderService: BlingOrderService,
  ) {
    this.api = this.blingService.api;
  }

  async process(
    order: Order,
    _feature: OrderCompletionFeature,
  ): Promise<OrderCompletionResult> {
    const { payment, seller, blingId } = await this.getConfigs(
      order.get('companyId').toString(),
    );

    try {
      const metadataKey = blingId ? `bling:${blingId}` : this.code;

      const token = await this.blingService.getInvoiceToken(
        order.get('companyId')!.toString(),
      );

      const result = await this.blingOrderService.getOrCreateBlingOrder(
        order,
        { payment, seller, blingId },
        metadataKey,
        token.token,
        'invoice',
      );

      const updatedOrder = result.value;

      if (result.isLeft()) {
        return {
          success: false,
          order: updatedOrder,
          message: 'Erro na criação do pedido no Bling',
        };
      }

      const metadata = updatedOrder.get('metadata') || {};
      const metadataResult = metadata[metadataKey] || {};

      if (metadataResult.id && !updatedOrder.get('invoiceId')) {
        updatedOrder.update({
          invoiceId: String(metadataResult.id),
          invoiceStatus: 'PROCESSING',
        });
      }

      if (
        updatedOrder.get('invoiceId') &&
        updatedOrder.get('invoiceStatus') !== 'CANCELLED' &&
        updatedOrder.get('invoiceStatus') !== 'ISSUED'
      ) {
        const invoiceLaunched = await this.launchNf(
          Number(updatedOrder.get('invoiceId')!),
          token.token,
          updatedOrder,
          blingId,
        );

        if (invoiceLaunched) {
          const metadata = updatedOrder.get('metadata') || {};
          const result = metadata[metadataKey] || {};

          result.invoiceId = invoiceLaunched;
          metadata[metadataKey] = result;

          updatedOrder.update({
            invoiceStatus: 'ISSUED',
            invoiceIssuedAt: new Date(),
            metadata,
          });

          this.logger.log(
            `Order ${updatedOrder.get('displayId')}: Invoice status updated to ISSUED (Bling ID: ${updatedOrder.get('invoiceId')!})`,
          );
        }
      }

      return {
        success: true,
        order: updatedOrder,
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
    blingId: string,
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
          blingId,
          payload,
          url: uri,
          data: data,
          blingOrderId,
          timestamp: new Date().toISOString(),
        },
      });

      await this.fetchNfceDetails(order, data.idNotaFiscal, blingId, token);

      return data.idNotaFiscal;
    } catch (error) {
      const { event } = this.blingService.tryError(error);

      if (event) {
        order.addEvent({
          ...event,
          name: 'Error launching invoice in Bling',
          code: 'BLING_INVOICE_LAUNCH_ERROR',
          metadata: {
            ...event.metadata,
            blingId,
          },
        });
      }

      return '';
    }
  }

  private async fetchNfceDetails(
    order: Order,
    nfceId: string,
    blingId: string,
    token: string,
  ): Promise<void> {
    try {
      this.logger.log(`Fetching NFCe details for ID: ${nfceId}`);

      const uri = this.blingService.getPath('GET_NFCE', {
        nfceId,
      });

      const { data } = await this.api.get(uri, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const nfceData = data?.data;

      if (!nfceData) {
        this.logger.warn(
          `Order ${order.get('displayId')}: NFCe details response missing data field`,
        );
        return;
      }

      const linkPDF = nfceData.linkPDF;

      if (linkPDF) {
        const metadata = order.get('metadata') || {};
        const metadataKey = blingId ? `bling:${blingId}` : this.code;
        const metadataResult = metadata[metadataKey] || {};

        metadataResult.invoice_pdf = linkPDF;
        metadata[metadataKey] = metadataResult;
        metadata.invoice_pdf = linkPDF;

        order.update({ metadata });

        this.logger.log(
          `Order ${order.get('displayId')}: NFCe PDF link saved to metadata`,
        );
      }

      order.addEvent({
        code: 'BLING_NFCE_DETAILS_RETRIEVED',
        name: 'NFCe details retrieved from Bling',
        description: `NFCe details including PDF link retrieved successfully`,
        processed: true,
        metadata: {
          blingId,
          nfceId,
          linkPDF: linkPDF || null,
          data: nfceData,
          timestamp: new Date().toISOString(),
        },
      });

      this.logger.log(
        `Order ${order.get('displayId')}: NFCe details retrieved successfully`,
      );
    } catch (error) {
      this.logger.error(
        `Order ${order.get('displayId')}: Error fetching NFCe details: ${error instanceof Error ? error.message : String(error)}`,
      );

      order.addEvent({
        code: 'BLING_NFCE_DETAILS_ERROR',
        name: 'Error fetching NFCe details from Bling',
        description: `Failed to retrieve NFCe details: ${error instanceof Error ? error.message : String(error)}`,
        processed: true,
        metadata: {
          blingId,
          nfceId,
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString(),
        },
      });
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
