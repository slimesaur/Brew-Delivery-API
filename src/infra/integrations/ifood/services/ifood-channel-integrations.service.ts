import {
  OrderChannelIntegration,
  CancelationReason,
  Reason,
} from '@/domain/application/integrations';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';
import { IFoodProccessEvent } from './ifood-proccess-event.service';
import { IFoodWebhookService } from './ifood-webhook.service';

@Injectable()
export class IFoodChannelIntegrations extends OrderChannelIntegration {
  private readonly logger = new Logger(IFoodChannelIntegrations.name);

  constructor(
    private service: IFoodService,
    private validator: IFoodWebhookService,
    private processEvent: IFoodProccessEvent,
  ) {
    super();
  }

  async getCompanyStatus(_: string, merchantId: string): Promise<any> {
    const uri = this.service.getPath('MERCHANT_STATUS', {
      merchantId,
    });

    try {
      const { data } = await this.service.api.get(uri);

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }

      return null;
    }
  }

  async deleteInterruption(
    _: string,
    merchantId: string,
    interruptionId: string,
  ): Promise<void> {
    const uri = this.service.getPath('INTERRUPTION_DELETE', {
      interruptionId: interruptionId,
      merchantId,
    });

    try {
      await this.service.api.delete(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async confirmOrder(_: string, order: Order): Promise<void> {
    const uri = this.service.getPath('CONFIRM_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      await this.service.api.post(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async startOrderPreparation(_: string, order: Order): Promise<void> {
    let uri: string | null = null;

    const type = order.get('metadata')?.type || 'FOOD';

    if (type === 'FOOD' || type === 'FOOD_SELF_SERVICE')
      uri = this.service.getPath('START_ORDER', {
        orderId: order.get('externalId') || order.id.toString(),
      });
    else if (type === 'GROCERY')
      uri = this.service.getPath('PICKING_START_SEPARATION', {
        orderId: order.get('externalId') || order.id.toString(),
      });

    if (!uri) return;

    try {
      await this.service.api.post(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async markOrderReady(_: string, order: Order): Promise<void> {
    let uri: string | null = null;

    const type = order.get('metadata')?.type || 'FOOD';

    if (type === 'FOOD' || type === 'FOOD_SELF_SERVICE')
      uri = this.service.getPath('READY_ORDER', {
        orderId: order.get('externalId') || order.id.toString(),
      });
    else if (type === 'GROCERY')
      uri = this.service.getPath('PICKING_END_SEPARATION', {
        orderId: order.get('externalId') || order.id.toString(),
      });

    if (!uri) return;

    try {
      const { data } = await this.service.api.post(uri);

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async dispatchOrder(_: string, order: Order): Promise<void> {
    let uri: string | null = null;

    const metadata = order.get('metadata') || {};

    const type = metadata.type || 'FOOD';
    const deliveryType = metadata.deliveryType || 'DELIVERY';
    const deliveryBy = metadata.deliveryBy || 'MERCHANT';

    if (
      type !== 'FOOD_SELF_SERVICE' &&
      deliveryBy === 'MERCHANT' &&
      deliveryType === 'DELIVERY'
    )
      uri = this.service.getPath('DISPATCH_ORDER', {
        orderId: order.get('externalId') || order.id.toString(),
      });

    if (!uri) return;

    try {
      const { data } = await this.service.api.post(uri);

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async listCancellationReasons(
    _: string,
    order: Order,
  ): Promise<Array<CancelationReason>> {
    const uri = this.service.getPath('LIST_CANCELLATIONS_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const { data } = await this.service.api.get(uri);

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }

      return [];
    }
  }

  async requestOrderCancellation(
    _: string,
    order: Order,
    reason: Reason,
  ): Promise<void> {
    const uri = this.service.getPath('CANCELLATION_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      await this.service.api.post(uri, reason);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async acceptDispute(_: string, disputeId: string, data: any): Promise<void> {
    const uri = this.service.getPath('ACCEPT_DISPUTE', {
      disputeId,
    });

    try {
      await this.service.api.post(uri, data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async rejectDispute(_: string, disputeId: string): Promise<void> {
    const uri = this.service.getPath('REJECT_DISPUTE', {
      disputeId,
    });

    try {
      await this.service.api.post(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async provideAlternativeDispute(
    _: string,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<void> {
    const uri = this.service.getPath('ALTERNATIVE_DISPUTE', {
      alternativeId,
      disputeId,
    });

    try {
      await this.service.api.post(uri, data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(`Error fetching ${uri}: ${error.message}`);
        this.logger.error(
          `Error fetching ${uri}: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error fetching ${uri}: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);

        this.logger.error(error);
      }
    }
  }

  async webhook(
    _: string,
    headers: Record<string, string>,
    _queryParams: Record<string, string>,
    body: any,
    rawBody: Buffer | undefined,
  ): Promise<{ data: any; code: number; redirect?: string }> {
    const signature = headers['x-ifood-signature'];

    const { status, error, event } = await this.validator.execute(
      body,
      rawBody,
      signature,
    );

    if (status) {
      return { code: status, data: { error } };
    }

    this.logger.debug(event);

    const data = await this.processEvent.execute(event);

    return { code: data.status, data: { error: data.error } };
  }
}
