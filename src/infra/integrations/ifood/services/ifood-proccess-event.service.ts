import { Amount } from '@/core/entities/amount';
import {
  CompaniesRepository,
  OrdersRepository,
  ProductTemplatesRepository,
} from '@/domain/application/repositories';
import { Order, PaymentMethod } from '@/domain/enterprise/entities';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';
import { Events, IEventIFood, IIFood } from '../dtos';

@Injectable()
export class IFoodProccessEvent {
  private readonly VERSION = '1.0.0';
  private readonly logger = new Logger(IFoodProccessEvent.name);

  constructor(
    private service: IFoodService,
    private orderRepository: OrdersRepository,
    private companiesRepository: CompaniesRepository,
    private productsRepository: ProductTemplatesRepository,
  ) {}

  public async execute(event: IEventIFood): Promise<{
    status: number;
    error?: string;
  }> {
    if (event.code === Events.KEEPALIVE) {
      this.logger.log('Keepalive event received');
      return { status: HttpStatus.ACCEPTED };
    }

    if (event.code === Events.PLACED) {
      return await this.createOrder(event);
    } else {
      return await this.createEvent(event);
    }
  }

  private async createEvent(event: IEventIFood): Promise<{
    status: number;
    error?: string;
  }> {
    const order = await this.orderRepository.findByExternalId(event.orderId);

    if (!order) {
      this.logger.error(
        `Order with external id ${event.orderId} not found in the database`,
      );
      return { status: HttpStatus.NOT_FOUND, error: 'Order not found' };
    }

    order.addEvent({
      externalId: event.id,
      name: 'Webhook iFood Event',
      description: 'iFood event received',
      code: event.code,
      metadata: event,
    });

    await this.orderRepository.save(order);

    return { status: HttpStatus.ACCEPTED };
  }

  private async createOrder(event: IEventIFood<'PLACED'>): Promise<{
    status: number;
    error?: string;
  }> {
    let order = await this.orderRepository.findByExternalId(event.orderId);

    if (order) {
      this.logger.log(
        `Order with external id ${event.orderId} already exists in the database`,
      );
      return { status: HttpStatus.ACCEPTED };
    }

    const company = await this.companiesRepository.findByIfoodId(
      event.merchantId,
    );

    if (!company) {
      this.logger.error(
        `Company with foody token ${event.merchantId} not found in the database`,
      );
      return { status: HttpStatus.NOT_FOUND, error: 'Merchant not found' };
    }

    const uri = this.service.getPath(this.service.ROUTES.ORDERS, {
      orderId: event.orderId,
    });

    let orderDetails: IIFood;

    try {
      const { data } = await this.service.api.get(uri);

      orderDetails = data;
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

      return {
        status: HttpStatus.BAD_REQUEST,
        error: 'Error on fetch order details',
      };
    }

    const sku = orderDetails.items
      .map((item) => item.externalCode)
      .filter(Boolean) as string[];

    const { data: products } = await this.productsRepository.findMany({
      limit: orderDetails.items.length + 10,
      page: 1,
      filter: {
        sku,
      },
    });

    if (!products.length) {
      this.logger.warn(`Products with skus ${sku} not found in the database`);
    }

    const delivery = orderDetails.delivery;

    order = Order.create({
      externalId: event.orderId,
      displayId: 'IF' + orderDetails.displayId,
      status: 'PENDING',
      provider: 'IFOOD',
      createdAt: new Date(orderDetails.createdAt || event.createdAt),
      companyId: company.id,
      latitude:
        delivery?.deliveryAddress.coordinates.latitude ||
        company.get('latitude'),
      longitude:
        delivery?.deliveryAddress.coordinates.longitude ||
        company.get('longitude'),
      deliveryAddress:
        delivery?.deliveryAddress.streetName || company.get('address'),
      deliveryNumber:
        delivery?.deliveryAddress.streetNumber || company.get('addressNumber'),
      deliveryNeighborhood:
        delivery?.deliveryAddress.neighborhood || company.get('neighborhood'),
      deliveryCity: delivery?.deliveryAddress.city || company.get('city'),
      deliveryState: delivery?.deliveryAddress.state || company.get('state'),
      deliveryCountry:
        delivery?.deliveryAddress.country || company.get('country'),
      deliveryPostalCode:
        delivery?.deliveryAddress.postalCode || company.get('postalCode'),
      deliveryComplement: delivery?.deliveryAddress.complement,
      deliveryInstructions: delivery?.deliveryAddress.reference,
      deliveryId: company.get('ifoodUseDelivery') ? orderDetails.id : null,
      clientName: orderDetails.customer.name,
      contactPhone: orderDetails.customer.phone?.number || '',
      recipientName: orderDetails.customer.name,
      recipientPhone: orderDetails.customer.phone?.number || '',
      recipientDocument: orderDetails.customer.documentNumber || '',
      appVersion: this.VERSION,
      deliveryFee: new Amount({ amount: orderDetails.total.deliveryFee || 0 }),
      discount: new Amount({ amount: orderDetails.total.benefits || 0 }),
      subtotal: new Amount({ amount: orderDetails.total.subTotal || 0 }),
      total: new Amount({ amount: orderDetails.total.orderAmount || 0 }),
      metadata: {
        clientId: orderDetails.customer.id,
        additionalFees: orderDetails.total.additionalFees || 0,
        displayId: orderDetails.displayId,
        localizer: orderDetails.customer.phone?.localizer,
        orderTiming: orderDetails.orderTiming,
        startDate: orderDetails.preparationStartDateTime,
        benefits: orderDetails.benefits,
      },
    });

    order.addEvent({
      externalId: event.id,
      name: 'Webhook iFood Event',
      description: 'iFood event received',
      code: event.code,
      metadata: event,
    });

    orderDetails.items.forEach((item) => {
      const product = item.externalCode
        ? products.find((product) => product.get('sku') === item.externalCode)
        : undefined;

      order.addLine({
        productId: product?.id,
        sku: product?.get('sku') || item.externalCode || item.id,
        name: item.name,
        quantity: item.quantity,
        percentageDiscount: 0,
        fixedDiscount: new Amount({ amount: 0 }),
        discount: new Amount({ amount: 0 }),
        unitPrice: new Amount({ amount: item.unitPrice }).add({
          amount: item.optionsPrice,
        }),
        subtotal: new Amount({ amount: item.price }),
        total: new Amount({ amount: item.totalPrice }),
        metadata: {
          options:
            item.options?.map((option) => ({
              name: option.name,
              quantity: option.quantity,
              price: new Amount({ amount: option.price }),
            })) || [],
          observations: item.observations,
        },
      });
    });

    orderDetails.payments.methods.forEach((payment) => {
      let method: PaymentMethod =
        payment.type === 'ONLINE' ? 'CREDIT_CARD' : 'ON_DELIVERY';

      if (payment.card) {
        method = 'PIX';
      }

      order.addPayment({
        status: payment.type === 'ONLINE' ? 'FINISHED' : 'PENDING',
        method,
        paymentId: payment.transaction?.authorizationCode,
        amount: new Amount({ amount: payment.value }),
        metadata: {
          authorizationCode: payment.transaction?.authorizationCode,
          acquirerDocument: payment.transaction?.acquirerDocument,
          changeFor: payment.cash?.changeFor,
        },
      });
    });

    await this.orderRepository.create(order);

    return { status: HttpStatus.ACCEPTED };
  }
}
