import {
  OrderCompletionIntegration,
  OrderCompletionResult,
  OrderCompletionFeature,
} from '@/domain/application/integrations';
import { IntegrationRepository } from '@/domain/application/repositories';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import { AxiosInstance } from 'axios';

import { BlingService } from '../../auth/bling.service';
import {
  BlingAuthIntegration,
  BlingCredentials,
} from '../bling-auth-integration.service';
import { BlingOrderService } from '../bling-order.service';

@Injectable()
export class BlingInvoiceIntegration implements OrderCompletionIntegration {
  private readonly logger = new Logger(BlingInvoiceIntegration.name);
  private readonly api: AxiosInstance;
  readonly features = [OrderCompletionFeature.INVOICE];
  readonly code = 'bling:invoice';

  constructor(
    private blingService: BlingService,
    private integrationRepository: IntegrationRepository,
    private blingOrderService: BlingOrderService,
    private blingAuthIntegration: BlingAuthIntegration,
  ) {
    this.api = this.blingService.api;
  }

  async process(
    order: Order,
    _feature: OrderCompletionFeature,
  ): Promise<OrderCompletionResult> {
    const companyId = order.get('companyId').toString();

    // Get integration for this company with invoice module
    const integration = await this.blingAuthIntegration.getIntegrationForModule(
      companyId,
      'invoice',
    );

    if (!integration) {
      return {
        success: false,
        order,
        message: 'No Bling integration with invoice module found',
      };
    }

    const integrationId = integration.id.toString();
    const { payment, seller, blingId } = this.getConfigsFromIntegration(
      integration.credentials<BlingCredentials>(),
      integrationId,
    );

    try {
      const metadataKey = blingId ? `bling:${blingId}` : this.code;

      const token = await this.blingService.getToken(integrationId);

      if (!token.token) {
        return {
          success: false,
          order,
          message: 'No valid token for Bling invoice',
        };
      }

      const result = await this.blingOrderService.getOrCreateBlingOrder(
        order,
        { payment, seller, blingId },
        metadataKey,
        token.token,
        integrationId,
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

  private async getExistingInvoiceId(
    blingOrderId: number,
    token: string,
  ): Promise<string | null> {
    try {
      const uri = this.blingService.getPath('GET_ORDER', {
        idPedidoVenda: blingOrderId,
      });

      const { data } = await this.api.get(uri, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      const invoiceId = data?.data?.notaFiscal?.id;

      if (invoiceId) {
        this.logger.log(
          `Bling order ${blingOrderId}: Found existing invoice ID: ${invoiceId}`,
        );
        return String(invoiceId);
      }

      return null;
    } catch (error) {
      this.logger.warn(
        `Bling order ${blingOrderId}: Error checking existing invoice: ${error instanceof Error ? error.message : String(error)}`,
      );
      return null;
    }
  }

  private async launchNf(
    blingOrderId: number,
    token: string,
    order: Order,
    blingId: string,
  ): Promise<string> {
    try {
      this.logger.log(
        `Bling order ${blingOrderId}: Checking for existing invoice`,
      );

      const existingInvoiceId = await this.getExistingInvoiceId(
        blingOrderId,
        token,
      );

      if (existingInvoiceId) {
        this.logger.log(
          `Bling order ${blingOrderId}: Invoice already exists (ID: ${existingInvoiceId}), fetching details only`,
        );

        order.addEvent({
          code: 'BLING_INVOICE_ALREADY_EXISTS',
          name: 'Invoice already exists in Bling',
          description: `Invoice already exists with ID: ${existingInvoiceId}, skipping emission`,
          processed: true,
          metadata: {
            blingId,
            blingOrderId,
            existingInvoiceId,
            timestamp: new Date().toISOString(),
          },
        });

        await this.fetchNfceDetails(order, existingInvoiceId, blingId, token);

        return existingInvoiceId;
      }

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
      const isAxiosError =
        error &&
        typeof error === 'object' &&
        'response' in error &&
        (error as any).response?.status === 400;

      if (isAxiosError) {
        this.logger.warn(
          `Bling order ${blingOrderId}: Got 400 error, checking if invoice was created anyway`,
        );

        const existingInvoiceId = await this.getExistingInvoiceId(
          blingOrderId,
          token,
        );

        if (existingInvoiceId) {
          this.logger.log(
            `Bling order ${blingOrderId}: Invoice was created despite 400 error (ID: ${existingInvoiceId})`,
          );

          order.addEvent({
            code: 'BLING_INVOICE_CREATED_ON_RETRY_CHECK',
            name: 'Invoice found after 400 error',
            description: `Invoice was created despite 400 error, ID: ${existingInvoiceId}`,
            processed: true,
            metadata: {
              blingId,
              blingOrderId,
              existingInvoiceId,
              timestamp: new Date().toISOString(),
            },
          });

          await this.fetchNfceDetails(order, existingInvoiceId, blingId, token);

          return existingInvoiceId;
        }
      }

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

  private async sendNfce(
    order: Order,
    nfceId: string,
    blingId: string,
    token: string,
  ): Promise<void> {
    try {
      this.logger.log(`Sending NFCe ${nfceId} to SEFAZ`);

      const uri = this.blingService.getPath('SEND_NFCE', {
        nfceId,
      });

      const payload = {};

      const { data } = await this.api.post(uri, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      this.logger.log(`NFCe ${nfceId}: Sent to SEFAZ successfully`);

      order.addEvent({
        code: 'BLING_NFCE_SENT',
        name: 'NFCe sent to SEFAZ',
        description: `NFCe ${nfceId} sent to SEFAZ successfully`,
        processed: true,
        metadata: {
          blingId,
          nfceId,
          payload,
          url: uri,
          data: data,
          timestamp: new Date().toISOString(),
        },
      });
    } catch (error) {
      const { event } = this.blingService.tryError(error);

      if (event) {
        order.addEvent({
          ...event,
          name: 'Error sending NFCe to SEFAZ',
          code: 'BLING_NFCE_SEND_ERROR',
          metadata: {
            ...event.metadata,
            blingId,
            nfceId,
          },
        });
      }

      this.logger.error(
        `NFCe ${nfceId}: Error sending to SEFAZ: ${error instanceof Error ? error.message : String(error)}`,
      );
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

      const needsToSend = !nfceData.xml || nfceData.situacao === 1;

      if (needsToSend) {
        this.logger.log(
          `NFCe ${nfceId}: Needs to be sent (xml empty: ${!nfceData.xml}, situacao: ${nfceData.situacao})`,
        );

        await this.sendNfce(order, nfceId, blingId, token);

        const { data: refreshedData } = await this.api.get(uri, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        const refreshedNfceData = refreshedData?.data;
        if (refreshedNfceData) {
          Object.assign(nfceData, refreshedNfceData);
        }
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

  private getConfigsFromIntegration(
    credentials: BlingCredentials,
    integrationId: string,
  ) {
    return {
      seller: {
        id: credentials?.sellerId || -1,
        name: credentials?.sellerName || '',
      },
      payment: {
        id: credentials?.paymentId || -1,
        name: credentials?.paymentName || '',
      },
      blingId: credentials?.blingId || integrationId,
    };
  }
}
