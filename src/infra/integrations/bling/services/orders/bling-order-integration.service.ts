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
import { METADATA_KEY_ORDERS, METADATA_PROVIDER, Routes } from '../../dtos';
import { BlingOrderService } from '../bling-order.service';

@Injectable()
export class BlingOrderIntegration implements OrderCompletionIntegration {
  private readonly logger = new Logger(BlingOrderIntegration.name);
  private readonly api: AxiosInstance;
  readonly features = [OrderCompletionFeature.ACCOUNTS];
  readonly code = 'bling:order';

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

      const token = await this.blingService.getOrdersToken(
        order.get('companyId')!.toString(),
      );

      // Get or create order in Bling
      const result = await this.blingOrderService.getOrCreateBlingOrder(
        order,
        { payment, seller, blingId },
        metadataKey,
        token.token,
        'orders',
      );

      const updatedOrder = result.value;

      if (result.isLeft()) {
        return {
          success: false,
          order: updatedOrder,
          message: 'Erro na criação do pedido no bling',
        };
      }

      const metadata = updatedOrder.get('metadata') || {};
      const metadataResult = metadata[metadataKey] || {};

      let accountsLaunched = metadataResult.account || false;

      if (!metadataResult.account && metadataResult.id) {
        accountsLaunched = await this.launchAccounts(
          metadataResult.id,
          token.token,
          updatedOrder,
          blingId,
        );

        if (accountsLaunched) {
          metadataResult.account = true;
          metadata[metadataKey] = metadataResult;

          updatedOrder.update({
            metadata,
          });

          this.logger.log(
            `Order ${updatedOrder.get('displayId')}: Account status updated to ISSUED (Bling ID: ${metadataResult.id})`,
          );
        }
      }

      return {
        success: accountsLaunched,
        order: updatedOrder,
        message: 'Nota fiscal emitida com sucesso',
      };
    } catch (error) {
      const { event, message } = this.blingService.tryError(error);

      if (event)
        order.addEvent({
          ...event,
          name: 'Error creating order in Bling',
          code: 'BLING_ORDER_CREATE_ERROR',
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
      // TODO: Implementar cancelamento de pedido no Bling
      this.logger.log(
        `Order ${displayId}: Cancelling Account with reason: ${reason}`,
      );

      order.update({
        invoiceStatus: 'CANCELLED',
        metadata: {
          ...order.get('metadata'),
          Account_cancelled_at: new Date().toISOString(),
          Account_cancellation_reason: reason,
        },
      });

      return {
        success: true,
        order,
        message: 'Nota fiscal cancelada com sucesso',
      };
    } catch (error) {
      this.logger.error(
        `Order ${displayId}: Error cancelling Account: ${error}`,
      );

      return {
        success: false,
        order,
        message: 'Erro ao cancelar nota fiscal',
      };
    }
  }

  private async launchAccounts(
    blingOrderId: number,
    token: string,
    order: Order,
    blingId: string,
  ): Promise<boolean> {
    try {
      this.logger.log(`Bling order ${blingOrderId}: Launching accounts`);

      const launchAccountsRoute = Routes.LAUNCH_ACCOUNTS.replace(
        '$idPedidoVenda',
        blingOrderId.toString(),
      );

      const payload = {};

      await this.api.post(launchAccountsRoute, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      this.logger.log(
        `Bling order ${blingOrderId}: Accounts launched successfully`,
      );

      order.addEvent({
        code: 'BLING_ORDER_ACCOUNTS_SUCCESS',
        name: 'Accounts launched in Bling',
        description: `Accounts launched successfully for order ${blingOrderId}`,
        processed: true,
        metadata: {
          blingId,
          payload,
          url: launchAccountsRoute,
          blingOrderId,
          timestamp: new Date().toISOString(),
        },
      });

      return true;
    } catch (error) {
      const { event } = this.blingService.tryError(error);

      if (event) {
        order.addEvent({
          ...event,
          name: 'Error launching accounts in Bling',
          code: 'BLING_ORDER_ACCOUNTS_ERROR',
          metadata: {
            ...event.metadata,
            blingId,
          },
        });
      }

      return false;
    }
  }

  private async getConfigs(companyId: string) {
    try {
      const metadatas = await this.metadataRepository.find(
        METADATA_KEY_ORDERS,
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
