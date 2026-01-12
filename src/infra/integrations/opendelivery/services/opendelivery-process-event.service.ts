import {
  CompaniesRepository,
  OrdersRepository,
} from '@/domain/application/repositories';
import { Order } from '@/domain/enterprise/entities';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import axios from 'axios';

import { OpenDeliveryService } from '../auth/api.service';
import {
  Events,
  EventMapping,
  NonInternalProcessEvents,
  OrderCreationEvents,
  OrderCompletionEvents,
  OrderCancellationEvents,
  IOpenDeliveryEvent,
  IOrderDetails,
} from '../dtos';
import { OpenDeliveryOrderService } from './opendelivery-order.service';

@Injectable()
export class OpenDeliveryProcessEvent {
  private readonly logger = new Logger(OpenDeliveryProcessEvent.name);

  constructor(
    private service: OpenDeliveryService,
    private orderRepository: OrdersRepository,
    private companiesRepository: CompaniesRepository,
    private orderService: OpenDeliveryOrderService,
  ) {}

  public async execute(
    event: IOpenDeliveryEvent,
    companyId: string,
    integrationId?: string,
  ): Promise<{
    status: number;
    error?: string;
  }> {
    // Check if this is an order creation event
    if (OrderCreationEvents.includes(event.eventType as any)) {
      return await this.createOrder(event, companyId, integrationId);
    } else {
      return await this.createEvent(event);
    }
  }

  /**
   * Add event to existing order
   */
  private async createEvent(event: IOpenDeliveryEvent): Promise<{
    status: number;
    error?: string;
  }> {
    let order = await this.orderRepository.findByExternalId(event.orderId);

    if (!order) {
      this.logger.error(
        `Order with external id ${event.orderId} not found for event ${event.eventType}`,
      );
      return { status: HttpStatus.NOT_FOUND, error: 'Order not found' };
    }

    // Add event to order
    order.addEvent({
      externalId: event.eventId,
      name: 'Webhook OpenDelivery Event',
      description: 'OpenDelivery event received',
      code: EventMapping[event.eventType] || event.eventType,
      metadata: event,
      processed: this.isProcessed(event),
    });

    // Update order status based on event
    order = await this.updateStatus(order, event);

    await this.orderRepository.save(order);

    this.logger.log(
      `Processed ${event.eventType} event for order ${event.orderId}`,
    );

    return { status: HttpStatus.ACCEPTED };
  }

  /**
   * Create new order from CREATED event
   */
  private async createOrder(
    event: IOpenDeliveryEvent,
    companyId: string,
    integrationId?: string,
  ): Promise<{
    status: number;
    error?: string;
  }> {
    // Check if order already exists
    const existingOrder = await this.orderRepository.findByExternalId(
      event.orderId,
    );

    if (existingOrder) {
      this.logger.log(`Order with external id ${event.orderId} already exists`);
      return { status: HttpStatus.ACCEPTED };
    }

    // Find company
    const company = await this.companiesRepository.findById(companyId);

    if (!company) {
      this.logger.error(`Company with id ${companyId} not found`);
      return { status: HttpStatus.NOT_FOUND, error: 'Company not found' };
    }

    // Fetch order details from OpenDelivery API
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
          `Error response: ${JSON.stringify(error.response?.data || {})}`,
        );
        this.logger.error(`Error status: ${error.response?.status}`);
      } else {
        this.logger.error(`Error fetching ${uri}`);
        this.logger.error(error);
      }

      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Error fetching order details',
      };
    }

    // Create order
    return await this.orderService.execute(
      event,
      orderDetails,
      company,
      undefined,
      integrationId,
    );
  }

  /**
   * Check if event should be marked as processed
   */
  private isProcessed(event: IOpenDeliveryEvent): boolean {
    return !NonInternalProcessEvents.includes(event.eventType as any);
  }

  /**
   * Update order status based on event type
   */
  private async updateStatus(
    order: Order,
    event: IOpenDeliveryEvent,
  ): Promise<Order> {
    const metadata = order.get('metadata') || {};
    const status = order.get('status');
    const date = new Date(event.createdAt);

    // Handle completion events
    if (
      OrderCompletionEvents.includes(event.eventType as any) &&
      status !== 'FINISHED'
    ) {
      order.finish(date);
    }

    // Handle cancellation events
    if (
      OrderCancellationEvents.includes(event.eventType as any) &&
      status !== 'CANCELLED'
    ) {
      const reason =
        (event.metadata?.reason as string) || 'Cancelled by OpenDelivery';
      order.cancel(null, reason, date);
    }

    // Handle dispatch event
    if (event.eventType === Events.DISPATCHED && status !== 'DELIVERING') {
      order.dispatch();
    }

    // Handle ready for pickup event
    if (
      event.eventType === Events.READY_FOR_PICKUP &&
      !metadata?.mark_as_ready
    ) {
      order.markAsReady();
    }

    // Handle confirmed event
    if (event.eventType === Events.CONFIRMED && !order.get('approvedAt')) {
      order.approve(null, date);
    }

    // Mark all events as processed on terminal states
    if (
      [Events.CONCLUDED, Events.CANCELLED, Events.REFUNDED].includes(
        event.eventType,
      )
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
