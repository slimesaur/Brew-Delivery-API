import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Optional } from '@/core/types/optional';
import {
  OrdersRepository,
  ProductTemplatesRepository,
} from '@/domain/application/repositories';
import { Company, Order, OrderProps } from '@/domain/enterprise/entities';
import { OrderCreatedEvent } from '@/domain/enterprise/events';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';
import axios from 'axios';

import { IFoodService } from '../auth/api.service';
import {
  DeliveryBy,
  IEventIFood,
  IOrderBag,
  IOrderDetails,
  OrderType,
} from '../dtos';
import { IfoodFood } from './ifood-food.service';
import { IfoodUserService } from './ifood-user.service';

@Injectable()
export class IfoodGroceries {
  private readonly VERSION = '1.0.0';
  private readonly logger = new Logger(IfoodGroceries.name);

  constructor(
    private service: IFoodService,
    private orderRepository: OrdersRepository,
    private productsRepository: ProductTemplatesRepository,
    private ifoodUserService: IfoodUserService,
    private foodService: IfoodFood,
  ) {}

  public async execute(
    event: IEventIFood<'PLACED'>,
    orderDetails: IOrderDetails,
    company: Company,
    existingOrder?: Order,
    integrationId?: string,
  ): Promise<{
    status: number;
    error?: string;
  }> {
    const uri = this.service.getPath('ORDER_VIRTUAL_BAG', {
      orderId: event.orderId,
    });

    let orderBag: IOrderBag;

    try {
      const api = await this.service.getApi({
        integrationId,
        companyId: company.id.toString(),
      });

      const { data } = await api.get(uri);

      orderBag = data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error?.response?.status === 404) {
          return this.foodService.execute(
            event,
            orderDetails,
            company,
            existingOrder,
            integrationId,
          );
        }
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

    let deliveryType: string = OrderType.DELIVERY;

    if (orderBag.operationMode.takeout) {
      deliveryType = OrderType.TAKEOUT;
    }

    const delivery = orderBag.operationMode.delivery;
    const customer = orderBag.customer;

    const user = await this.ifoodUserService.getUser({
      id: customer.id,
      name: customer.name,
      email: customer.email,
      phone: customer.phones?.length
        ? customer.phones[0]?.phone || ''
        : customer?.localizer?.phone || '',
      document: customer.document?.value,
    });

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
    const feesParsed =
      orderBag.fees?.map((fee) => {
        const values = fee.values?.map((value) => {
          const parsed = new Amount({
            amount: value.amount?.value || 0,
            isInteger: true,
          });

          fees.add(parsed);

          return {
            ...value,
            amount: value?.amount
              ? { ...value.amount, value: parsed.float }
              : undefined,
          };
        });

        return {
          ...fee,
          values: values,
        };
      }) || [];

    const subtotal = new Amount({
      amount: orderBag.bag.prices.grossValue.value,
      isInteger: true,
    });

    const total = new Amount()
      .add(deliveryFee)
      .add(fees)
      .add(subtotal)
      .sub(discount);

    const displayId: string[] = [];

    if (company.get('shortName')) {
      displayId.push(company.get('shortName') || '');
      displayId.push('#');
    }

    displayId.push(orderBag.shortCode);

    const payload: Optional<
      OrderProps,
      'createdAt' | 'lines' | 'coupons' | 'events' | 'payments' | 'provider'
    > = {
      externalId: event.orderId,
      displayId: displayId.join(''),
      status: 'PENDING',
      provider: 'IFOOD',
      createdAt: new Date(orderBag.createdAt || event.createdAt),
      companyId: company.id,
      integrationId: integrationId ? new UniqueEntityID(integrationId) : null,
      clientId: user?.id || null,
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
      contactPhone: customer.phones?.length
        ? customer.phones[0]?.phone || ''
        : customer?.localizer?.phone || '',
      recipientName: customer.name,
      recipientPhone: customer.phones?.length ? customer.phones[0].phone : '',
      recipientDocument: orderBag.taxPayer.identification.value || '',
      appVersion: this.VERSION,
      localizer: customer.localizer?.code || null,
      observation: `Pedido ${orderDetails.customer.ordersCountOnMerchant + 1} na loja - ${orderDetails.customer.segmentation}`,
      deliveryFee: deliveryFee,
      deliveryType: deliveryType as any,
      discount: discount,
      subtotal: subtotal,
      total: total,
      metadata: {
        type: 'GROCERY',
        deliveryType: deliveryType,
        deliveryBy: delivery?.provider || DeliveryBy.MERCHANT,
        isScheduled: !!orderDetails.schedule,
        clientId: customer.id,
        additionalFees: fees.float,
        fees: feesParsed || [],
        displayId: orderBag.shortCode,
        localizer: customer.localizer?.code,
        orderTiming: orderBag.operationMode.schedulingType,
        startDate: orderBag.operationMode.preparation.start,
        benefits: benefits,
        pickupCode: orderBag.verificationCodes?.find(
          (code) => code.name === 'PICKUP_CODE',
        )?.value,
        allowEdit: existingOrder ? false : true,
      },
    };

    let order: Order;

    if (existingOrder) {
      order = existingOrder;

      order.update({
        ...payload,
        metadata: {
          ...order.get('metadata'),
          ...payload.metadata,
        },
        deliveryId: existingOrder.get('deliveryId') || null,
        status: existingOrder.get('status'),
      });
      order.get('lines').update([]);
      order.get('payments').update([]);

      order.startPreparation();
      order.markAsReady();
    } else {
      order = Order.create(payload);
    }

    order.addEvent({
      externalId: event.id,
      name: 'Webhook iFood Event',
      description: 'iFood event received',
      code: event.code,
      metadata: {
        ...event,
        metadata: { detail: orderDetails, bag: orderBag },
      },
      processed: true,
    });

    orderBag.bag.items.forEach((item) => {
      const itemDetail = orderDetails.items.find(
        (i) => i.uniqueId === item.uniqueId,
      )!;

      const getProduct = (value?: string) => {
        if (!value) return undefined;

        return products.find((p) => p.get('sku') === value);
      };

      let product = getProduct(itemDetail.externalCode);

      if (!product) product = getProduct(itemDetail.ean);

      order.addLine({
        productId: product?.id,
        externalId: item.uniqueId,
        ean: product?.get('ean') || item.ean || '',
        sku: product?.get('sku') || itemDetail.externalCode || '',
        name: item.name,
        quantity: item.unavailable ? 0 : item.quantity,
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
          allowEdit: existingOrder ? false : true,
          unavailable: item.unavailable,
          options: [],
          observations: item.note,
          originalQuantity: item.quantity,
        },
      });
    });

    orderBag.payment.methods.forEach((payment) => {
      order.addPayment({
        status: payment.liability === 'IFOOD' ? 'FINISHED' : 'PENDING',
        method: 'IFOOD',
        paymentId: payment.uniqueId,
        amount: new Amount({ amount: payment.amount.value, isInteger: true }),
        metadata: {
          changeFor: new Amount({
            amount: payment.cash?.changeFor.value || 0,
            isInteger: true,
          }).float,
          brandCard: payment.card?.brand,
          method: payment.name,
        },
      });
    });

    if (existingOrder) {
      await this.orderRepository.save(order);
    } else {
      order.addDomainEvent(new OrderCreatedEvent(order));
      await this.orderRepository.create(order);
    }

    return { status: HttpStatus.ACCEPTED };
  }
}
