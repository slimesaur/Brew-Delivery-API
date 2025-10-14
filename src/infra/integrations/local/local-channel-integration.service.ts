import { right } from '@/core/either';
import {
  OrderChannelIntegration,
  CancelationReason,
  Reason,
  Result,
} from '@/domain/application/integrations';
import { Company, Order } from '@/domain/enterprise/entities';
import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class LocalChannelIntegration extends OrderChannelIntegration {
  private readonly logger = new Logger(LocalChannelIntegration.name);

  async getCompanyStatus(_: string, company: Company): Promise<Result<any>> {
    this.logger.log(
      `Get company status for local order - Company: ${company.id.toString()}`,
    );

    return right({
      status: 'AVAILABLE',
      source: 'LOCAL',
    });
  }

  async deleteInterruption(
    _: string,
    company: Company,
    interruptionId: string,
  ): Promise<Result> {
    this.logger.log(
      `Delete interruption for local order - Company: ${company.id.toString()}, Interruption: ${interruptionId}`,
    );

    return right(null);
  }

  async confirmOrder(_: string, order: Order): Promise<Result> {
    this.logger.log(`Confirm local order - Order: ${order.id.toString()}`);

    return right(null);
  }

  async startOrderPreparation(_: string, order: Order): Promise<Result> {
    this.logger.log(
      `Start preparation for local order - Order: ${order.id.toString()}`,
    );

    return right(null);
  }

  async markOrderReady(_: string, order: Order): Promise<Result> {
    this.logger.log(
      `Mark local order as ready - Order: ${order.id.toString()}`,
    );

    return right(null);
  }

  async dispatchOrder(_: string, order: Order): Promise<Result> {
    this.logger.log(`Dispatch local order - Order: ${order.id.toString()}`);

    return right(null);
  }

  async listCancellationReasons(
    _: string,
    order: Order,
  ): Promise<Result<Array<CancelationReason>>> {
    this.logger.log(
      `List cancellation reasons for local order - Order: ${order.id.toString()}`,
    );

    const reasons: CancelationReason[] = [
      {
        cancelCodeId: '1',
        description: 'Cliente solicitou cancelamento',
      },
      {
        cancelCodeId: '2',
        description: 'Produto indisponível',
      },
      {
        cancelCodeId: '3',
        description: 'Erro no pedido',
      },
      {
        cancelCodeId: '4',
        description: 'Problema com pagamento',
      },
      {
        cancelCodeId: '5',
        description: 'Tempo de preparo excedido',
      },
      {
        cancelCodeId: '99',
        description: 'Outros motivos',
      },
    ];

    return right(reasons);
  }

  async requestOrderCancellation(
    _: string,
    order: Order,
    reason: Reason,
  ): Promise<Result> {
    this.logger.log(
      `Request cancellation for local order - Order: ${order.id.toString()}, Reason: ${reason.reason}`,
    );

    return right(null);
  }

  async acceptDispute(
    _: string,
    order: Order,
    disputeId: string,
    _data?: any,
  ): Promise<Result> {
    this.logger.warn(
      `Accept dispute called for local order - Order: ${order.id.toString()}, Dispute: ${disputeId}`,
    );

    return right(null);
  }

  async rejectDispute(
    _: string,
    order: Order,
    disputeId: string,
    reason: string,
  ): Promise<Result> {
    this.logger.warn(
      `Reject dispute called for local order - Order: ${order.id.toString()}, Dispute: ${disputeId}, Reason: ${reason}`,
    );

    return right(null);
  }

  async provideAlternativeDispute(
    _: string,
    order: Order,
    disputeId: string,
    alternativeId: string,
    _data: any,
  ): Promise<Result> {
    this.logger.warn(
      `Provide alternative dispute called for local order - Order: ${order.id.toString()}, Dispute: ${disputeId}, Alternative: ${alternativeId}`,
    );

    return right(null);
  }

  async editItem(
    _: string,
    order: Order,
    itemId: string,
    _data: any,
  ): Promise<Result> {
    this.logger.warn(
      `Edit item called for local order - Order: ${order.id.toString()}, Item: ${itemId}`,
    );

    return right(null);
  }

  async webhook(
    _: string,
    _headers: Record<string, string>,
    _queryParams: Record<string, string>,
    _body: any,
    _rawBody: Buffer | undefined,
  ): Promise<Result<{ data: any; code: number; redirect?: string }>> {
    this.logger.error(
      'Webhook called for local integration - This should not happen',
    );

    return right({
      code: 400,
      data: {
        error: 'Webhooks are not supported for local orders (APP/BACKOFFICE)',
      },
    });
  }
}
