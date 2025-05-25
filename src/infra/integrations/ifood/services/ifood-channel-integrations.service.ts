import { left, right } from '@/core/either';
import { BadError } from '@/core/errors';
import {
  OrderChannelIntegration,
  CancelationReason,
  Reason,
  Result,
} from '@/domain/application/integrations';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';
import { Events } from '../dtos';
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

  async getCompanyStatus(_: string, merchantId: string): Promise<Result<any>> {
    const uri = this.service.getPath('MERCHANT_STATUS', {
      merchantId,
    });

    try {
      const { data } = await this.service.api.get(uri);

      return right(data);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(
        new BadError('Ops, não foi possível obter o status da empresa'),
      );
    }
  }

  async deleteInterruption(
    _: string,
    merchantId: string,
    interruptionId: string,
  ): Promise<Result> {
    const uri = this.service.getPath('INTERRUPTION_DELETE', {
      interruptionId: interruptionId,
      merchantId,
    });

    try {
      await this.service.api.delete(uri);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(new BadError('Ops, não foi possível deletar a interrupção'));
    }
  }

  async confirmOrder(_: string, order: Order): Promise<Result> {
    const uri = this.service.getPath('CONFIRM_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      await this.service.api.post(uri);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(new BadError('Ops, não foi possível confirmar o pedido'));
    }
  }

  async startOrderPreparation(_: string, order: Order): Promise<Result> {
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

    if (!uri) return right(null);

    try {
      await this.service.api.post(uri);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(
        new BadError('Ops, não foi possível iniciar a preparação do pedido'),
      );
    }
  }

  async markOrderReady(_: string, order: Order): Promise<Result> {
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

    if (!uri) return right(null);

    try {
      await this.service.api.post(uri);

      return right(null);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const { data, status } = error.response;

        if (status === 409 && data?.code === 'PICKING_COMPLETED')
          return right(null);

        if (status === 409 && data?.message)
          return left(new BadError(data.message));
      }

      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(
        new BadError('Ops, não foi possível marcar o pedido como pronto'),
      );
    }
  }

  async dispatchOrder(_: string, order: Order): Promise<Result> {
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

    if (!uri) return right(null);

    try {
      await this.service.api.post(uri);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(new BadError('Ops, não foi possível despachar o pedido'));
    }
  }

  async listCancellationReasons(
    _: string,
    order: Order,
  ): Promise<Result<Array<CancelationReason>>> {
    const uri = this.service.getPath('LIST_CANCELLATIONS_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const { data } = await this.service.api.get(uri);

      return right(data);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(
        new BadError('Ops, não foi possível listar os motivos de cancelamento'),
      );
    }
  }

  async requestOrderCancellation(
    _: string,
    order: Order,
    reason: Reason,
  ): Promise<Result> {
    const uri = this.service.getPath('CANCELLATION_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      await this.service.api.post(uri, reason);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(new BadError('Ops, não foi possível cancelar o pedido'));
    }
  }

  async acceptDispute(
    _: string,
    disputeId: string,
    data: any,
  ): Promise<Result> {
    const uri = this.service.getPath('ACCEPT_DISPUTE', {
      disputeId,
    });

    try {
      await this.service.api.post(uri, data);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(new BadError('Ops, não foi possível aceitar o pedido'));
    }
  }

  async rejectDispute(
    _: string,
    disputeId: string,
    reason: string,
  ): Promise<Result> {
    const uri = this.service.getPath('REJECT_DISPUTE', {
      disputeId,
    });

    try {
      await this.service.api.post(uri, {
        reason,
      });

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(new BadError('Ops, não foi possível rejeitar a disputa'));
    }
  }

  async provideAlternativeDispute(
    _: string,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<Result> {
    const uri = this.service.getPath('ALTERNATIVE_DISPUTE', {
      alternativeId,
      disputeId,
    });

    try {
      await this.service.api.post(uri, data);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (error) left(parsed);

      return left(new BadError('Ops, não foi possível fornecer alternativa'));
    }
  }

  async editItem(
    _: string,
    order: Order,
    itemId: string,
    data: any,
  ): Promise<Result> {
    const uri = this.service.getPath('PICKING_MODIFY_ITEM', {
      orderId: order.get('externalId') || order.id.toString(),
      uniqueId: itemId,
    });

    try {
      if (!itemId) return left(new BadError('É necessário informar o item'));

      const metadata = order.get('metadata') || {};

      if (metadata.type !== 'GROCERY') {
        return left(new BadError('Só é possível editar itens de mercados'));
      }

      const events = order.get('events').getItems() || [];

      const hasStartedPicking = events.some(
        (event) => event.get('code') === Events.SEPARATION_STARTED,
      );

      const hasFinishedPicking = events.some(
        (event) => event.get('code') === Events.SEPARATION_ENDED,
      );

      if (!hasStartedPicking) {
        return left(new BadError('É necessário iniciar separação de itens'));
      }

      if (hasFinishedPicking) {
        return left(new BadError('Ja foi finalizada a separação de itens'));
      }

      if (data.quantity <= 0) {
        await this.service.api.delete(uri);
      } else {
        await this.service.api.patch(uri, data);
      }

      return right(null);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const { data, status } = error.response;

        if (status === 409 && data?.message)
          return left(new BadError(data.message));
      }

      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

      return left(new BadError('Ops, não foi possível editar o item'));
    }
  }

  async webhook(
    _: string,
    headers: Record<string, string>,
    _queryParams: Record<string, string>,
    body: any,
    rawBody: Buffer | undefined,
  ): Promise<Result<{ data: any; code: number; redirect?: string }>> {
    const signature = headers['x-ifood-signature'];

    const { status, error, event } = await this.validator.execute(
      body,
      rawBody,
      signature,
    );

    if (status) {
      return right({ code: status, data: { error } });
    }

    this.logger.debug(event);

    const data = await this.processEvent.execute(event);

    return right({ code: data.status, data: { error: data.error } });
  }
}
