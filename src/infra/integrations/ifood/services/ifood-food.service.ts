import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  OrdersRepository,
  ProductTemplatesRepository,
} from '@/domain/application/repositories';
import { Company, Order } from '@/domain/enterprise/entities';
import { OrderCreatedEvent } from '@/domain/enterprise/events';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';

import { DeliveryBy, IEventIFood, IOrderDetails, OrderType } from '../dtos';
import { IfoodUserService } from './ifood-user.service';

@Injectable()
export class IfoodFood {
  private readonly VERSION = '1.0.0';
  private readonly logger = new Logger(IfoodFood.name);

  constructor(
    private orderRepository: OrdersRepository,
    private productsRepository: ProductTemplatesRepository,
    private ifoodUserService: IfoodUserService,
  ) {}

  public async execute(
    event: IEventIFood<'PLACED'>,
    orderDetails: IOrderDetails,
    company: Company,
    _order?: Order,
    integrationId?: string,
  ): Promise<{
    status: number;
    error?: string;
  }> {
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

    let deliveryType: string = OrderType.DELIVERY;

    if (orderDetails.takeout) {
      deliveryType = OrderType.TAKEOUT;
    } else if (orderDetails.dineIn) {
      deliveryType = OrderType.DINE_IN;
    } else if (orderDetails.indoor) {
      deliveryType = OrderType.INDOOR;
    }

    const delivery = orderDetails.delivery;

    // Get or create user
    const user = await this.ifoodUserService.getUser({
      id: orderDetails.customer.id,
      name: orderDetails.customer.name,
      document: orderDetails.customer.documentNumber,
    });

    const withoutDelivery = Boolean(
      orderDetails.takeout || orderDetails.dineIn,
    );

    const displayId: string[] = [];

    if (company.get('shortName')) {
      displayId.push(company.get('shortName') || '');
      displayId.push('#');
    }

    displayId.push(orderDetails.displayId);

    const order = Order.create({
      externalId: event.orderId,
      displayId: displayId.join(''),
      status: 'PENDING',
      provider: 'IFOOD',
      createdAt: new Date(orderDetails.createdAt || event.createdAt),
      companyId: company.id,
      integrationId: integrationId ? new UniqueEntityID(integrationId) : null,
      clientId: user?.id || null,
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
      deliveryId:
        withoutDelivery || delivery?.deliveredBy === DeliveryBy.IFOOD
          ? orderDetails.id
          : null,
      clientName: orderDetails.customer.name,
      contactPhone: orderDetails.customer.phone?.number || '',
      recipientName: orderDetails.customer.name,
      recipientPhone: orderDetails.customer.phone?.number || '',
      recipientDocument: orderDetails.customer.documentNumber || '',
      appVersion: this.VERSION,
      localizer: orderDetails.customer.phone?.localizer || null,
      observation: `Pedido ${orderDetails.customer.ordersCountOnMerchant + 1} na loja - ${orderDetails.customer.segmentation}`,
      deliveryFee: new Amount({ amount: orderDetails.total.deliveryFee || 0 }),
      deliveryType: deliveryType as any,
      discount: new Amount({ amount: orderDetails.total.benefits || 0 }),
      subtotal: new Amount({ amount: orderDetails.total.subTotal || 0 }),
      total: new Amount({ amount: orderDetails.total.orderAmount || 0 }),
      metadata: {
        type: orderDetails.category,
        deliveryType: deliveryType,
        deliveryBy: delivery?.deliveredBy || DeliveryBy.MERCHANT,
        isScheduled: !!orderDetails.schedule,
        clientId: orderDetails.customer.id,
        additionalFees: orderDetails.total.additionalFees || 0,
        fees: orderDetails.additionalFees || [],
        displayId: orderDetails.displayId,
        localizer: orderDetails.customer.phone?.localizer,
        orderTiming: orderDetails.orderTiming,
        startDate: orderDetails.preparationStartDateTime,
        benefits: orderDetails.benefits || [],
        pickupCode: orderDetails.delivery?.pickupCode || '',
      },
    });

    order.addEvent({
      externalId: event.id,
      name: 'Webhook iFood Event',
      description: 'iFood event received',
      code: event.code,
      metadata: {
        ...event,
        metadata: { detail: orderDetails },
      },
      processed: true,
    });

    orderDetails.items.forEach((item) => {
      const getProduct = (value?: string) => {
        if (!value) return undefined;

        return products.find((p) => p.get('sku') === value);
      };

      let product = getProduct(item.externalCode);

      if (!product) product = getProduct(item.ean);

      order.addLine({
        productId: product?.id,
        externalId: item.id,
        ean: product?.get('ean') || item.ean || '',
        sku: product?.get('sku') || item.externalCode || '',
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
              id: option.id,
              name: option.name,
              quantity: option.quantity,
              price: new Amount({ amount: option.price }),
              customizations:
                option.customizations?.map((customization) => ({
                  id: customization.id,
                  name: customization.name,
                  quantity: customization.quantity,
                  price: new Amount({ amount: customization.price }),
                })) || [],
            })) || [],
          observations: item.observations,
        },
      });
    });

    orderDetails.payments.methods.forEach((payment) => {
      order.addPayment({
        status: payment.type === 'ONLINE' ? 'FINISHED' : 'PENDING',
        method: 'IFOOD',
        paymentId: payment.transaction?.authorizationCode,
        amount: new Amount({ amount: payment.value }),
        metadata: {
          authorizationCode: payment.transaction?.authorizationCode,
          acquirerDocument: payment.transaction?.acquirerDocument,
          changeFor: payment.cash?.changeFor,
          brandCard: payment.card?.brand,
          method: payment.method,
        },
      });
    });

    order.addDomainEvent(new OrderCreatedEvent(order));

    await this.orderRepository.create(order);

    return { status: HttpStatus.ACCEPTED };
  }
}
