import {
  CompaniesRepository,
  OrdersRepository,
} from '@/domain/application/repositories';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';
import {
  Events,
  NonInternalProcessEvents,
  IEventIFood,
  IOrderDetails,
} from '../dtos';
import { IfoodFood } from './ifood-food.service';
import { IfoodGroceries } from './ifood-groceries.service';

@Injectable()
export class IFoodProccessEvent {
  private readonly VERSION = '1.0.0';
  private readonly logger = new Logger(IFoodProccessEvent.name);

  constructor(
    private service: IFoodService,
    private orderRepository: OrdersRepository,
    private companiesRepository: CompaniesRepository,
    private food: IfoodFood,
    private groceries: IfoodGroceries,
  ) {}

  public async execute(
    event: IEventIFood,
    companyId: string,
    integrationId?: string,
  ): Promise<{
    status: number;
    error?: string;
  }> {
    if (event.code === Events.KEEPALIVE) {
      this.logger.log('Keepalive event received');
      return { status: HttpStatus.ACCEPTED };
    }

    if (
      event.code === Events.PLACED ||
      event.code === Events.SEPARATION_ENDED
    ) {
      return await this.createOrder(event, companyId, integrationId);
    } else {
      return await this.createEvent(event);
    }
  }

  private async createEvent(event: IEventIFood): Promise<{
    status: number;
    error?: string;
  }> {
    let order = await this.orderRepository.findByExternalId(event.orderId);

    if (!order) {
      this.logger.error(
        `Order with external id ${event.orderId} not found in the database to event ${event.code}`,
      );
      return { status: HttpStatus.NOT_FOUND, error: 'Order not found' };
    }

    order.addEvent({
      externalId: event.id,
      name: 'Webhook iFood Event',
      description: 'iFood event received',
      code: event.code,
      metadata: event,
      processed: this.isProcessed(event),
    });

    order = await this.udpateStatus(order, event);

    await this.orderRepository.save(order);

    return { status: HttpStatus.ACCEPTED };
  }

  private async createOrder(
    event: IEventIFood<'PLACED'>,
    companyId: string,
    integrationId?: string,
  ): Promise<{
    status: number;
    error?: string;
  }> {
    const order = await this.orderRepository.findByExternalId(event.orderId);

    if (order && event.code === Events.PLACED) {
      this.logger.log(
        `Order with external id ${event.orderId} already exists in the database`,
      );
      return { status: HttpStatus.ACCEPTED };
    }

    const company = await this.companiesRepository.findById(
      order?.get('companyId')?.toString() || companyId,
    );

    if (!company) {
      this.logger.error(
        `Company with merchant id ${event.merchantId} not found in the database`,
      );
      return { status: HttpStatus.NOT_FOUND, error: 'Merchant not found' };
    }

    const uri = this.service.getPath('ORDER_DETAILS', {
      orderId: event.orderId,
    });

    let orderDetails: IOrderDetails;

    try {
      const api = await this.service.getApi({
        integrationId,
        companyId: company.id.toString(),
      });

      const { data } = await api.get(uri);

      orderDetails = data;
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

      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Error on fetch order details',
      };
    }

    if (orderDetails.category === 'GROCERY') {
      return await this.groceries.execute(
        event,
        orderDetails,
        company,
        order || undefined,
        integrationId,
      );
    } else {
      return await this.food.execute(
        event,
        orderDetails,
        company,
        order || undefined,
        integrationId,
      );
    }
  }

  private isProcessed(event: IEventIFood) {
    return !NonInternalProcessEvents[
      event.fullCode as keyof typeof NonInternalProcessEvents
    ];
  }

  private async udpateStatus(order: Order, event: IEventIFood) {
    const metadata = order.get('metadata') || {};
    const status = order.get('status');

    const date = new Date(event.createdAt);

    if (
      [Events.CONCLUDED, Events.DELIVERY_DROP_CODE_VALIDATION_SUCCESS].includes(
        event.code,
      ) &&
      status !== 'FINISHED'
    ) {
      order.finish(date);
    }
    if (event.code === Events.CANCELLED && status !== 'CANCELLED') {
      order.cancel(null, 'Canceled by iFood', date);
    }
    if (event.code === Events.DISPATCHED && status !== 'DELIVERING') {
      order.dispatch();
    }
    if (event.code === Events.READY_TO_PICKUP && !metadata?.mark_as_ready) {
      order.markAsReady();
    }
    if (event.code === Events.READY_TO_PICKUP && !metadata?.start_preparation) {
      order.startPreparation();
    }

    if (
      event.code === Events.SEPARATION_STARTED &&
      !metadata?.start_preparation
    ) {
      order.startPreparation();
    }

    if (event.code === Events.SEPARATION_STARTED && !metadata?.allowEdit) {
      order.update({
        metadata: {
          ...metadata,
          allowEdit: true,
        },
      });
    }

    if (event.code === Events.SEPARATION_ENDED && !metadata?.mark_as_ready) {
      order.markAsReady();
    }

    if (event.code === Events.SEPARATION_ENDED && metadata?.allowEdit) {
      order.update({
        metadata: {
          ...metadata,
          allowEdit: false,
        },
      });
    }

    if (event.code === Events.CONFIRMED && !order.get('approvedAt')) {
      order.approve(null, date);
    }

    if (
      [
        Events.HANDSHAKE_SETTLEMENT,
        Events.CONCLUDED,
        Events.CANCELLED,
      ].includes(event.code)
    ) {
      order
        .get('events')
        .getItems()
        .forEach((orderEvent) => {
          if (!orderEvent.get('processed')) {
            orderEvent.update({ processed: true });
          }
        });
    }

    return order;
  }
}
