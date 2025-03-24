import { Amount } from '@/core/entities/amount';
import {
  OrdersRepository,
  ProductTemplatesRepository,
} from '@/domain/application/repositories';
import { Company, Order, PaymentMethod } from '@/domain/enterprise/entities';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';
import { IEventIFood, IOrderBag, IOrderDetails } from '../dtos';

@Injectable()
export class IfoodGroceries {
  private readonly VERSION = '1.0.0';
  private readonly logger = new Logger(IfoodGroceries.name);

  constructor(
    private service: IFoodService,
    private orderRepository: OrdersRepository,
    private productsRepository: ProductTemplatesRepository,
  ) {}

  public async execute(
    event: IEventIFood<'PLACED'>,
    orderDetails: IOrderDetails,
    company: Company,
  ): Promise<{
    status: number;
    error?: string;
  }> {
    const uri = this.service.getPath('ORDER_VIRTUAL_BAG', {
      orderId: event.orderId,
    });

    let orderBag: IOrderBag;

    try {
      const { data } = await this.service.api.get(uri);

      orderBag = data;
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

    const ean = orderBag.bag.items
      .map((item) => item.ean)
      .filter(Boolean) as string[];

    const { data: products } = await this.productsRepository.findMany({
      limit: orderBag.bag.items.length + 10,
      page: 1,
      filter: {
        ean,
      },
    });

    if (!products.length) {
      this.logger.warn(`Products with eans ${ean} not found in the database`);
    }

    let deliveryType = 'DELIVERY';

    if (orderBag.operationMode.takeout) {
      deliveryType = 'TAKEOUT';
    }

    const delivery = orderBag.operationMode.delivery;
    const customer = orderBag.customer;

    const discount = new Amount();
    const benefits = orderBag.benefit?.benefits?.map((benefit) => ({
      ...benefit,
      sponsorships: benefit.sponsorships.map((sponsorship) => {
        const amount = new Amount({
          amount: sponsorship.amount.value,
          isInteger: true,
        });

        discount.add(amount);

        return {
          ...sponsorship,
          amount: {
            ...sponsorship.amount,
            amount: amount.float,
          },
        };
      }),
    }));

    const deliveryFee = new Amount({
      amount: delivery?.prices.grossValue.value || 0,
      isInteger: true,
    });

    const fees = new Amount();
    orderBag.fees?.forEach((fee) => {
      fee.values?.forEach((value) => {
        fees.add(
          new Amount({
            amount: value.amount?.value || 0,
            isInteger: true,
          }),
        );
      });
    });

    const subtotal = new Amount({
      amount: orderBag.bag.prices.grossValue.value,
      isInteger: true,
    });

    const total = new Amount()
      .add(deliveryFee)
      .add(fees)
      .add(subtotal)
      .sub(discount);

    const order = Order.create({
      externalId: event.orderId,
      displayId: 'IF' + orderBag.shortCode,
      status: 'PENDING',
      provider: 'IFOOD',
      createdAt: new Date(orderBag.createdAt || event.createdAt),
      companyId: company.id,
      latitude: Number(
        delivery?.destination.latitude || company.get('latitude'),
      ),
      longitude: Number(
        delivery?.destination.longitude || company.get('longitude'),
      ),
      deliveryAddress:
        delivery?.destination.streetName || company.get('address'),
      deliveryNumber:
        delivery?.destination.streetNumber || company.get('addressNumber'),
      deliveryNeighborhood:
        delivery?.destination.district || company.get('neighborhood'),
      deliveryCity: delivery?.destination.city || company.get('city'),
      deliveryState: delivery?.destination.state || company.get('state'),
      deliveryCountry: delivery?.destination.country || company.get('country'),
      deliveryPostalCode:
        delivery?.destination.zipCode || company.get('postalCode'),
      deliveryComplement: delivery?.destination.complement,
      deliveryId: delivery?.provider !== 'MERCHANT' ? orderBag.id : null,
      clientName: customer.name,
      contactPhone: customer.phones[0]?.phone || '',
      recipientName: customer.name,
      recipientPhone: customer.phones?.length ? customer.phones[0].phone : '',
      recipientDocument: orderBag.taxPayer.identification.value || '',
      appVersion: this.VERSION,
      deliveryFee: deliveryFee,
      discount: discount,
      subtotal: subtotal,
      total: total,
      metadata: {
        type: 'GROCERY',
        deliveryType: deliveryType,
        deliveryBy: delivery?.type || 'MERCHANT',
        isScheduled: !!orderDetails.schedule,
        clientId: customer.id,
        additionalFees: fees.float,
        fees: orderBag.fees || [],
        displayId: orderBag.shortCode,
        localizer: customer.localizer,
        orderTiming: orderBag.operationMode.schedulingType,
        startDate: orderBag.operationMode.preparation.start,
        benefits: benefits,
        pickupCode: orderBag.verificationCodes?.find(
          (code) => code.name === 'PICKUP_CODE',
        )?.value,
      },
    });

    order.addEvent({
      externalId: event.id,
      name: 'Webhook iFood Event',
      description: 'iFood event received',
      code: event.code,
      metadata: event,
      processed: true,
    });

    orderBag.bag.items.forEach((item) => {
      const product = item.ean
        ? products.find((product) => product.get('sku') === item.ean)
        : undefined;

      order.addLine({
        productId: product?.id,
        sku: product?.get('sku') || item.ean || item.uniqueId,
        name: item.name,
        quantity: item.quantity,
        percentageDiscount: 0,
        fixedDiscount: new Amount({ amount: 0 }),
        discount: new Amount({ amount: 0 }),
        unitPrice: new Amount({
          amount: item.prices.unitValue.value,
          isInteger: true,
        }),
        subtotal: new Amount({
          amount: item.prices.grossValue.value,
          isInteger: true,
        }),
        total: new Amount({
          amount: item.prices.grossValue.value,
          isInteger: true,
        }),
        metadata: {
          unavailable: item.unavailable,
          options: [],
          observations: item.note,
          originalQuantity: item.quantity,
        },
      });
    });

    orderBag.payment.methods.forEach((payment) => {
      const method: PaymentMethod =
        payment.liability === 'IFOOD' ? 'CREDIT_CARD' : 'ON_DELIVERY';

      order.addPayment({
        status: method === 'CREDIT_CARD' ? 'FINISHED' : 'PENDING',
        method,
        paymentId: payment.uniqueId,
        amount: new Amount({ amount: payment.amount.value, isInteger: true }),
        metadata: {
          changeFor: new Amount({
            amount: payment.cash?.changeFor.value || 0,
            isInteger: true,
          }).float,
          brandCard: payment.card?.brand,
        },
      });
    });

    await this.orderRepository.create(order);

    return { status: HttpStatus.ACCEPTED };
  }
}
