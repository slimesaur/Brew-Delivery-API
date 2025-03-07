import {
  ExternalIntegration,
  CancelationReason,
  Reason,
} from '@/domain/application/integrations';
import { OrderProvider } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';

@Injectable()
export class IFoodIntegrations extends ExternalIntegration {
  private readonly logger = new Logger(IFoodIntegrations.name);

  constructor(private service: IFoodService) {
    super();
  }

  async getCompanyStatus(_: OrderProvider, merchantId: string): Promise<any> {
    const uri = this.service.getPath(this.service.ROUTES.MERCHANT_STATUS, {
      merchantId,
    });

    try {
      const { data } = await this.service.api.get(uri);

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }

      return null;
    }
  }

  async deleteInterruption(
    _: OrderProvider,
    merchantId: string,
    interruptionId: string,
  ): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.INTERRUPTION_DELETE, {
      interruptionId: interruptionId,
      merchantId,
    });

    try {
      await this.service.api.delete(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }

  async confirmOrder(_: OrderProvider, orderId: string): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.CONFIRM_ORDER, {
      orderId,
    });

    try {
      await this.service.api.post(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }

  async startOrderPreparation(
    _: OrderProvider,
    orderId: string,
  ): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.START_ORDER, {
      orderId,
    });

    try {
      await this.service.api.post(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }

  async markOrderReady(_: OrderProvider, orderId: string): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.READY_ORDER, {
      orderId,
    });

    try {
      const { data } = await this.service.api.post(uri);

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }

  async dispatchOrder(_: OrderProvider, orderId: string): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.DISPATCH_ORDER, {
      orderId,
    });

    try {
      const { data } = await this.service.api.post(uri);

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }

  async listCancellationReasons(
    _: OrderProvider,
    orderId: string,
  ): Promise<Array<CancelationReason>> {
    const uri = this.service.getPath(
      this.service.ROUTES.LIST_CANCELLATIONS_ORDER,
      {
        orderId,
      },
    );

    try {
      const { data } = await this.service.api.get(uri);

      return data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }

      return [];
    }
  }

  async requestOrderCancellation(
    _: OrderProvider,
    orderId: string,
    reason: Reason,
  ): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.CANCELLATION_ORDER, {
      orderId,
    });

    try {
      await this.service.api.post(uri, reason);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }

  async acceptDispute(_: OrderProvider, disputeId: string): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.ACCEPT_DISPUTE, {
      disputeId,
    });

    try {
      await this.service.api.post(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }

  async rejectDispute(_: OrderProvider, disputeId: string): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.REJECT_DISPUTE, {
      disputeId,
    });

    try {
      await this.service.api.post(uri);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }

  async provideAlternativeDispute(
    _: OrderProvider,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<void> {
    const uri = this.service.getPath(this.service.ROUTES.ALTERNATIVE_DISPUTE, {
      alternativeId,
      disputeId,
    });

    try {
      await this.service.api.post(uri, data);
    } catch (error) {
      if (axios.isAxiosError(error)) {
        this.logger.error(
          `Error authenticating with iFood API: ${error.message}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(
          `Error authenticating with iFood API: ${error.response?.status}`,
        );
      } else {
        this.logger.error(`Error authenticating with iFood API`);

        this.logger.error(error);
      }
    }
  }
}
