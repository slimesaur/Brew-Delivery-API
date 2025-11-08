import { left, right } from '@/core/either';
import { BadError } from '@/core/errors';
import {
  OrderChannelIntegration,
  CancelationReason,
  Reason,
  Result,
} from '@/domain/application/integrations';
import { MetadataRepository } from '@/domain/application/repositories';
import { Company, Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';
import { Events, OrderType } from '../dtos';
import { IFoodProccessEvent } from './ifood-proccess-event.service';
import { IFoodWebhookService } from './ifood-webhook.service';

@Injectable()
export class IFoodChannelIntegrations extends OrderChannelIntegration {
  private readonly logger = new Logger(IFoodChannelIntegrations.name);

  constructor(
    private service: IFoodService,
    private validator: IFoodWebhookService,
    private processEvent: IFoodProccessEvent,
    private metadataRepository: MetadataRepository,
  ) {
    super();
  }

  async getCompanyStatus(_: string, company: Company): Promise<Result<any>> {
    const metadata = await this.metadataRepository.find(
      'ifood-integration',
      'ifood',
      { company: company.id.toString() },
    );

    if (!metadata?.length) return left(new BadError('Empresa não encontrada'));

    const { ifoodId, storeType } = metadata[0].meta();

    const uri = this.service.getPath('MERCHANT_STATUS', {
      merchantId: ifoodId,
    });

    try {
      const { data } = await this.service.api(storeType).get(uri);

      return right(data);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

      return left(
        new BadError('Ops, não foi possível obter o status da empresa'),
      );
    }
  }

  async deleteInterruption(
    _: string,
    company: Company,
    interruptionId: string,
  ): Promise<Result> {
    const metadata = await this.metadataRepository.find(
      'ifood-integration',
      'ifood',
      { company: company.id.toString() },
    );

    if (!metadata?.length) return left(new BadError('Empresa não encontrada'));

    const { ifoodId, storeType } = metadata[0].meta();

    const uri = this.service.getPath('INTERRUPTION_DELETE', {
      interruptionId: interruptionId,
      merchantId: ifoodId,
    });

    try {
      await this.service.api(storeType).delete(uri);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

      return left(new BadError('Ops, não foi possível deletar a interrupção'));
    }
  }

  async confirmOrder(_: string, order: Order): Promise<Result> {
    const uri = this.service.getPath('CONFIRM_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );
      await api.post(uri);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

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
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );
      await api.post(uri);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      // TODO: PRECISA REVISAR, SUBINDO APENAS COMO CORREÇÃO POR CONTA DO PROPRIO IFOOD
      if (
        axios.isAxiosError(error) &&
        error?.response?.status === 403 &&
        type === 'GROCERY'
      )
        return right(null);

      if (parsed) left(parsed);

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
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );
      await api.post(uri);

      return right(null);
    } catch (error) {
      // TODO: PRECISA REVISAR, SUBINDO APENAS COMO CORREÇÃO POR CONTA DO PROPRIO IFOOD
      if (
        axios.isAxiosError(error) &&
        error?.response?.status === 403 &&
        type === 'GROCERY'
      ) {
        this.service.tryError(uri, error);
        return right(null);
      }

      if (axios.isAxiosError(error) && error.response) {
        const { data, status } = error.response;

        if (status === 409 && data?.code === 'PICKING_COMPLETED')
          return right(null);

        if (status === 409 && data?.message)
          return left(new BadError(data.message));
      }

      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

      return left(
        new BadError('Ops, não foi possível marcar o pedido como pronto'),
      );
    }
  }

  async dispatchOrder(_: string, order: Order): Promise<Result> {
    let uri: string | null = null;

    const metadata = order.get('metadata') || {};

    const type = metadata.type || 'FOOD';
    const deliveryType =
      order.get('deliveryType') || metadata.deliveryType || OrderType.DELIVERY;
    const deliveryBy = metadata.deliveryBy || 'MERCHANT';

    if (
      type !== 'FOOD_SELF_SERVICE' &&
      deliveryBy === 'MERCHANT' &&
      deliveryType === OrderType.DELIVERY
    )
      uri = this.service.getPath('DISPATCH_ORDER', {
        orderId: order.get('externalId') || order.id.toString(),
      });

    if (!uri) return right(null);

    try {
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );
      await api.post(uri);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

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
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );
      const { data } = await api.get(uri);

      return right(data);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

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
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );
      await api.post(uri, reason);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

      return left(new BadError('Ops, não foi possível cancelar o pedido'));
    }
  }

  async acceptDispute(
    _: string,
    order: Order,
    disputeId: string,
    data: any,
  ): Promise<Result> {
    const uri = this.service.getPath('ACCEPT_DISPUTE', {
      disputeId,
    });

    try {
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );
      await api.post(uri, data);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

      return left(new BadError('Ops, não foi possível aceitar o pedido'));
    }
  }

  async rejectDispute(
    _: string,
    order: Order,
    disputeId: string,
    reason: string,
  ): Promise<Result> {
    const uri = this.service.getPath('REJECT_DISPUTE', {
      disputeId,
    });

    try {
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );

      await api.post(uri, {
        reason,
      });

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

      return left(new BadError('Ops, não foi possível rejeitar a disputa'));
    }
  }

  async provideAlternativeDispute(
    _: string,
    order: Order,
    disputeId: string,
    alternativeId: string,
    data: any,
  ): Promise<Result> {
    const uri = this.service.getPath('ALTERNATIVE_DISPUTE', {
      alternativeId,
      disputeId,
    });

    try {
      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );
      await api.post(uri, data);

      return right(null);
    } catch (error) {
      const parsed = this.service.tryError(uri, error);

      if (parsed) left(parsed);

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

      const api = await this.service.getApiForCompany(
        order.get('companyId').toString(),
      );

      if (data.quantity <= 0) {
        await api.delete(uri);
      } else {
        await api.patch(uri, data);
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

    const { status, error, event, companyId } = await this.validator.execute(
      body,
      rawBody,
      signature,
    );

    if (status) {
      return right({ code: status, data: { error } });
    }

    this.logger.log(event);

    const data = await this.processEvent.execute(event, companyId);

    return right({ code: data.status, data: { error: data.error } });
  }
}
