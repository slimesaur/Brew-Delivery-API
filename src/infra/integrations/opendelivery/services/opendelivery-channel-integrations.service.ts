import { left, right } from '@/core/either';
import { BadError } from '@/core/errors';
import {
  OrderChannelIntegration,
  CancelationReason,
  Reason,
  Result,
} from '@/domain/application/integrations';
import { IntegrationRepository } from '@/domain/application/repositories';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

import { OpenDeliveryService } from '../auth/api.service';
import {
  DeliveryBy,
  OrderType,
  IOrderConfirmRequest,
  CancellationCode,
} from '../dtos';
import { OpenDeliveryProcessEvent } from './opendelivery-process-event.service';
import { OpenDeliveryWebhookService } from './opendelivery-webhook.service';

@Injectable()
export class OpenDeliveryChannelIntegrations extends OrderChannelIntegration {
  private readonly logger = new Logger(OpenDeliveryChannelIntegrations.name);

  constructor(
    private service: OpenDeliveryService,
    private validator: OpenDeliveryWebhookService,
    private processEvent: OpenDeliveryProcessEvent,
    private integrationRepository: IntegrationRepository,
  ) {
    super();
  }

  /**
   * Get API instance for an order
   */
  private async getApiForOrder(order: Order): Promise<AxiosInstance> {
    const integrationId = order.get('integrationId')?.toString();

    if (integrationId) {
      return this.service.getApi({ integrationId });
    }

    // Fallback: find first OpenDelivery integration for company
    const companyId = order.get('companyId').toString();
    const integrations =
      await this.integrationRepository.findByCompanyAndProvider(
        companyId,
        'opendelivery',
      );

    if (!integrations?.length) {
      throw new Error(
        `No OpenDelivery integration found for company ${companyId}`,
      );
    }

    return this.service.getApi({
      integrationId: integrations[0].id.toString(),
    });
  }

  /**
   * Confirm an order
   * POST /v1/orders/{orderId}/confirm
   */
  async confirmOrder(_: string, order: Order): Promise<Result> {
    const uri = this.service.getPath('CONFIRM_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.getApiForOrder(order);

      const body: IOrderConfirmRequest = {
        createdAt: new Date().toISOString(),
        orderExternalCode: order.id.toString(),
      };

      await api.post(uri, body);

      return right(null);
    } catch (error) {
      this.service.tryError(uri, error);

      return left(new BadError('Ops, nao foi possivel confirmar o pedido'));
    }
  }

  /**
   * Start order preparation
   * POST /v1/orders/{orderId}/preparing
   */
  async startOrderPreparation(_: string, order: Order): Promise<Result> {
    const uri = this.service.getPath('PREPARING', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.getApiForOrder(order);
      await api.post(uri);
    } catch (error) {
      // Ignorar erros - endpoint pode nao estar disponivel
      this.logger.debug(
        `PREPARING endpoint error (ignored): ${axios.isAxiosError(error) ? error.message : 'unknown'}`,
      );
    }

    return right(null);
  }

  /**
   * Mark order as ready for pickup
   * POST /v1/orders/{orderId}/readyForPickup
   */
  async markOrderReady(_: string, order: Order): Promise<Result> {
    const uri = this.service.getPath('READY_FOR_PICKUP', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.getApiForOrder(order);
      await api.post(uri, {});

      return right(null);
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        const { data, status } = error.response;

        // Handle already ready scenario
        if (status === 422 && data?.message) {
          return left(new BadError(data.message));
        }
      }

      this.service.tryError(uri, error);

      return left(
        new BadError('Ops, nao foi possivel marcar o pedido como pronto'),
      );
    }
  }

  /**
   * Dispatch order for delivery
   * POST /v1/orders/{orderId}/dispatch
   * Only for MERCHANT delivery
   */
  async dispatchOrder(_: string, order: Order): Promise<Result> {
    const metadata = order.get('metadata') || {};

    const deliveryType =
      order.get('deliveryType') || metadata.deliveryType || OrderType.DELIVERY;
    const deliveryBy = metadata.deliveryBy || DeliveryBy.MERCHANT;

    // Only dispatch if merchant handles delivery
    if (
      deliveryBy !== DeliveryBy.MERCHANT ||
      deliveryType !== OrderType.DELIVERY
    ) {
      return right(null);
    }

    const uri = this.service.getPath('DISPATCH_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.getApiForOrder(order);
      await api.post(uri, {
        dispatchedAt: new Date().toISOString(),
      });

      return right(null);
    } catch (error) {
      this.service.tryError(uri, error);

      return left(new BadError('Ops, nao foi possivel despachar o pedido'));
    }
  }

  /**
   * Mark order as delivered
   * POST /v1/orders/{orderId}/delivered
   * Only for MERCHANT delivery when sendDelivered is true
   */
  async markOrderDelivered(_: string, order: Order): Promise<Result> {
    const metadata = order.get('metadata') || {};

    // Only call if sendDelivered flag is set
    if (!metadata.sendDelivered) {
      return right(null);
    }

    const deliveryBy = metadata.deliveryBy || DeliveryBy.MERCHANT;

    // Only for merchant delivery
    if (deliveryBy !== DeliveryBy.MERCHANT) {
      return right(null);
    }

    const uri = this.service.getPath('DELIVERED_ORDER', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.getApiForOrder(order);
      await api.post(uri);

      return right(null);
    } catch (error) {
      this.service.tryError(uri, error);

      return left(
        new BadError('Ops, nao foi possivel marcar o pedido como entregue'),
      );
    }
  }

  /**
   * List cancellation reasons
   * OpenDelivery uses predefined codes from CancellationCode enum
   */
  async listCancellationReasons(
    _: string,
    _order: Order,
  ): Promise<Result<Array<CancelationReason>>> {
    // Return predefined cancellation reasons from OpenDelivery spec
    const reasons: CancelationReason[] = Object.values(CancellationCode).map(
      (code) => ({
        cancelCodeId: code,
        description: this.getCancellationDescription(code),
      }),
    );

    return right(reasons);
  }

  /**
   * Request order cancellation
   * POST /v1/orders/{orderId}/requestCancellation
   */
  async requestOrderCancellation(
    _: string,
    order: Order,
    reason: Reason,
  ): Promise<Result> {
    const uri = this.service.getPath('REQUEST_CANCELLATION', {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.getApiForOrder(order);

      await api.post(uri, {
        reason: reason.reason || 'Cancelado pelo estabelecimento',
        code:
          reason.cancellationCode ||
          CancellationCode.INTERNAL_DIFFICULTIES_OF_THE_RESTAURANT,
        mode: 'MANUAL',
      });

      return right(null);
    } catch (error) {
      this.service.tryError(uri, error);

      return left(new BadError('Ops, nao foi possivel cancelar o pedido'));
    }
  }

  /**
   * Accept dispute (cancellation or refund request)
   * POST /v1/orders/{orderId}/acceptCancellation or /acceptRefund
   */
  async acceptDispute(
    _: string,
    order: Order,
    disputeId: string,
    _data: unknown,
  ): Promise<Result> {
    const isCancellation = this.isDisputeFromCancellation(order, disputeId);
    const routeKey = isCancellation ? 'ACCEPT_CANCELLATION' : 'ACCEPT_REFUND';

    const uri = this.service.getPath(routeKey, {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.getApiForOrder(order);
      await api.post(uri);

      return right(null);
    } catch (error) {
      this.service.tryError(uri, error);

      const msg = isCancellation
        ? 'Ops, nao foi possivel aceitar o cancelamento'
        : 'Ops, nao foi possivel aceitar o reembolso';

      return left(new BadError(msg));
    }
  }

  /**
   * Reject dispute (cancellation or refund request)
   * POST /v1/orders/{orderId}/rejectCancellation or /rejectRefund
   */
  async rejectDispute(
    _: string,
    order: Order,
    disputeId: string,
    reason: string,
  ): Promise<Result> {
    const isCancellation = this.isDisputeFromCancellation(order, disputeId);
    const routeKey = isCancellation ? 'REJECT_CANCELLATION' : 'REJECT_REFUND';

    const uri = this.service.getPath(routeKey, {
      orderId: order.get('externalId') || order.id.toString(),
    });

    try {
      const api = await this.getApiForOrder(order);

      await api.post(uri, {
        reason,
        code: 'OTHER',
      });

      return right(null);
    } catch (error) {
      this.service.tryError(uri, error);

      const msg = isCancellation
        ? 'Ops, nao foi possivel rejeitar o cancelamento'
        : 'Ops, nao foi possivel rejeitar o reembolso';

      return left(new BadError(msg));
    }
  }

  /**
   * Provide alternative for dispute
   * OpenDelivery doesn't support this - return success
   */
  async provideAlternativeDispute(
    _: string,
    _order: Order,
    _disputeId: string,
    _alternativeId: string,
    _data: unknown,
  ): Promise<Result> {
    // Not supported in OpenDelivery
    return right(null);
  }

  /**
   * Edit item
   * OpenDelivery doesn't support item editing like iFood Grocery
   */
  async editItem(
    _: string,
    _order: Order,
    _itemId: string,
    _data: unknown,
  ): Promise<Result> {
    return left(
      new BadError('Edicao de itens nao suportada para OpenDelivery'),
    );
  }

  /**
   * Process incoming webhook
   */
  async webhook(
    _: string,
    headers: Record<string, string>,
    _queryParams: Record<string, string>,
    body: unknown,
    rawBody: Buffer | undefined,
  ): Promise<Result<{ data: unknown; code: number; redirect?: string }>> {
    const { status, error, event, companyId, integrationId } =
      await this.validator.execute(body, rawBody, headers);

    if (status) {
      return right({ code: status, data: { error } });
    }

    this.logger.log(
      `Processing ${event.eventType} event for order ${event.orderId}`,
    );

    const data = await this.processEvent.execute(
      event,
      companyId,
      integrationId,
    );

    return right({ code: data.status, data: { error: data.error } });
  }

  /**
   * Determina se a disputa e de um evento de cancelamento ou refund
   * Procura nos eventos do pedido pelo disputeId (externalId do evento)
   */
  private isDisputeFromCancellation(order: Order, disputeId: string): boolean {
    const events = order.get('events')?.getItems() || [];

    const cancellationCodes = ['CAR', 'OCR']; // CANCELLATION_REQUESTED, ORDER_CANCELLATION_REQUEST

    const event = events.find((e) => e.get('externalId') === disputeId);

    if (event) {
      return cancellationCodes.includes(event.get('code'));
    }

    const pendingDispute = events
      .filter((e) => !e.get('processed'))
      .filter((e) => ['CAR', 'OCR', 'URR'].includes(e.get('code')))
      .sort(
        (a, b) => b.get('createdAt').getTime() - a.get('createdAt').getTime(),
      )[0];

    if (pendingDispute) {
      return cancellationCodes.includes(pendingDispute.get('code'));
    }

    // Default: ORDER_CANCELLATION_REQUEST
    return true;
  }

  /**
   * Get human-readable description for cancellation code
   */
  private getCancellationDescription(code: CancellationCode): string {
    const descriptions: Record<CancellationCode, string> = {
      [CancellationCode.SYSTEMIC_ISSUES]: 'Problemas sistemicos',
      [CancellationCode.DUPLICATE_APPLICATION]: 'Pedido duplicado',
      [CancellationCode.UNAVAILABLE_ITEM]: 'Item indisponivel',
      [CancellationCode.RESTAURANT_WITHOUT_DELIVERY_PERSON]:
        'Restaurante sem entregador',
      [CancellationCode.OUTDATED_MENU]: 'Cardapio desatualizado',
      [CancellationCode.ORDER_OUTSIDE_THE_DELIVERY_AREA]:
        'Pedido fora da area de entrega',
      [CancellationCode.BLOCKED_CUSTOMER]: 'Cliente bloqueado',
      [CancellationCode.OUTSIDE_DELIVERY_HOURS]: 'Fora do horario de entrega',
      [CancellationCode.INTERNAL_DIFFICULTIES_OF_THE_RESTAURANT]:
        'Dificuldades internas do restaurante',
      [CancellationCode.RISK_AREA]: 'Area de risco',
      [CancellationCode.DELIVERY_PROBLEM]: 'Problema na entrega',
    };

    return descriptions[code] || code;
  }
}
