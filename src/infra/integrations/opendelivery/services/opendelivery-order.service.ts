import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  IntegrationRepository,
  OrdersRepository,
  ProductTemplatesRepository,
} from '@/domain/application/repositories';
import { Company, Order } from '@/domain/enterprise/entities';
import { OrderCreatedEvent } from '@/domain/enterprise/events';
import { Injectable, HttpStatus, Logger } from '@nestjs/common';

import {
  DeliveryBy,
  IOpenDeliveryEvent,
  IOrderDetails,
  OrderType,
  EventMapping,
} from '../dtos';
import { OpenDeliveryOrderValidatorService } from '../implementations';
import { OpenDeliveryUserService } from './opendelivery-user.service';

@Injectable()
export class OpenDeliveryOrderService {
  private readonly VERSION = '1.0.0';
  private readonly logger = new Logger(OpenDeliveryOrderService.name);

  constructor(
    private orderRepository: OrdersRepository,
    private productsRepository: ProductTemplatesRepository,
    private userService: OpenDeliveryUserService,
    private integrationRepository: IntegrationRepository,
    private orderValidator: OpenDeliveryOrderValidatorService,
  ) {}

  public async execute(
    event: IOpenDeliveryEvent,
    orderDetails: IOrderDetails,
    company: Company,
    _order?: Order,
    integrationId?: string,
  ): Promise<{
    status: number;
    error?: string;
  }> {
    // Get product SKUs from order items
    const sku = orderDetails.items
      .map((item) => item.externalCode)
      .filter(Boolean) as string[];

    // Find products by SKU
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

    // Determine delivery type
    let deliveryType: string = OrderType.DELIVERY;

    if (orderDetails.takeout) {
      deliveryType = OrderType.TAKEOUT;
    } else if (orderDetails.indoor) {
      deliveryType = OrderType.INDOOR;
    }

    const delivery = orderDetails.delivery;

    // Get or create user
    const user = await this.userService.getUser({
      id: orderDetails.customer.id,
      name: orderDetails.customer.name,
      email: orderDetails.customer.email,
      phone: orderDetails.customer.phone?.number,
      document: orderDetails.customer.documentNumber,
    });

    const withoutDelivery = Boolean(
      orderDetails.takeout || orderDetails.indoor,
    );

    let integrationInfo: { id: string; code: string; name: string } | null =
      null;

    if (integrationId) {
      const integration =
        await this.integrationRepository.findById(integrationId);

      if (integration) {
        integrationInfo = {
          id: integrationId,
          code: integration.credentials()?.code || integration.get('provider'),
          name: integration.get('name'),
        };
      }
    }

    // Build display ID
    const displayId: string[] = [];

    if (company.get('shortName')) {
      displayId.push(company.get('shortName') || '');
      displayId.push('#');
    }

    displayId.push(orderDetails.displayId);

    // Create order
    const order = Order.create({
      externalId: event.orderId,
      displayId: displayId.join(''),
      status: 'PENDING',
      provider: 'OPENDELIVERY',
      createdAt: new Date(orderDetails.createdAt || event.createdAt),
      companyId: company.id,
      integrationId: integrationId ? new UniqueEntityID(integrationId) : null,
      clientId: user?.id || null,
      latitude:
        delivery?.deliveryAddress?.coordinates?.latitude ||
        company.get('latitude'),
      longitude:
        delivery?.deliveryAddress?.coordinates?.longitude ||
        company.get('longitude'),
      deliveryAddress:
        delivery?.deliveryAddress?.street || company.get('address'),
      deliveryNumber:
        delivery?.deliveryAddress?.number || company.get('addressNumber'),
      deliveryNeighborhood:
        delivery?.deliveryAddress?.district || company.get('neighborhood'),
      deliveryCity: delivery?.deliveryAddress?.city || company.get('city'),
      deliveryState: delivery?.deliveryAddress?.state || company.get('state'),
      deliveryCountry:
        delivery?.deliveryAddress?.country || company.get('country'),
      deliveryPostalCode:
        delivery?.deliveryAddress?.postalCode || company.get('postalCode'),
      deliveryComplement:
        integrationInfo?.code === '99'
          ? (delivery?.deliveryAddress?.reference ??
            delivery?.deliveryAddress?.complement)
          : delivery?.deliveryAddress?.complement,
      deliveryInstructions:
        integrationInfo?.code === '99'
          ? (delivery?.deliveryAddress?.complement ?? '')
          : delivery?.deliveryAddress?.reference,
      deliveryId:
        withoutDelivery || delivery?.deliveredBy === DeliveryBy.MARKETPLACE
          ? orderDetails.id
          : null,
      clientName: orderDetails.customer.name,
      contactPhone: orderDetails.customer.phone?.number || '',
      recipientName: orderDetails.customer.name,
      recipientPhone: orderDetails.customer.phone?.number || '',
      recipientDocument: orderDetails.customer.documentNumber || '',
      appVersion: this.VERSION,
      localizer: null,
      observation: orderDetails.extraInfo || '',
      deliveryFee: new Amount({ amount: this.getDeliveryFee(orderDetails) }),
      deliveryType: deliveryType as any,
      discount: new Amount({ amount: orderDetails.total.discount?.value || 0 }),
      subtotal: new Amount({
        amount: orderDetails.total.itemsPrice?.value || 0,
      }),
      total: new Amount({ amount: orderDetails.total.orderAmount?.value || 0 }),
      metadata: {
        type: orderDetails.type,
        deliveryType: deliveryType,
        deliveryBy: delivery?.deliveredBy || DeliveryBy.MERCHANT,
        isScheduled: !!orderDetails.schedule,
        clientId: orderDetails.customer.id,
        additionalFees: orderDetails.total.otherFees?.value || 0,
        fees: orderDetails.otherFees || [],
        displayId: orderDetails.displayId,
        orderTiming: orderDetails.orderTiming,
        startDate: orderDetails.preparationStartDateTime,
        benefits: orderDetails.discounts || [],
        pickupCode: delivery?.pickupCode || '',
        sourceAppId: orderDetails.sourceAppId,
        sendPreparing: orderDetails.sendPreparing,
        sendDelivered: orderDetails.sendDelivered,
        sendPickedUp: orderDetails.sendPickedUp,
        sendTracking: orderDetails.sendTracking,
        integration: integrationInfo,
      },
    });

    // Add initial event
    order.addEvent({
      externalId: event.eventId,
      name: 'Webhook OpenDelivery Event',
      description: 'OpenDelivery event received',
      code: EventMapping[event.eventType] || event.eventType,
      metadata: {
        ...event,
        metadata: { detail: orderDetails },
      },
      processed: true,
    });

    // Add order lines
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
        unitPrice: new Amount({ amount: item.unitPrice?.value }).add({
          amount: item.optionsPrice?.value || 0,
        }),
        subtotal: new Amount({ amount: item.unitPrice?.value }).mul(
          item.quantity,
        ),
        total: new Amount({ amount: item.totalPrice?.value }),
        metadata: {
          options:
            item.options?.map((option) => ({
              id: option.id,
              name: option.name,
              quantity: option.quantity,
              price: new Amount({ amount: option.unitPrice?.value }),
              externalCode: option.externalCode,
            })) || [],
          observations: item.specialInstructions,
        },
      });
    });

    // Add payments
    orderDetails.payments.methods.forEach((payment) => {
      order.addPayment({
        status: payment.type === 'PREPAID' ? 'FINISHED' : 'PENDING',
        method: 'OPENDELIVERY',
        paymentId: payment.transaction?.authorizationCode,
        amount: new Amount({ amount: payment.value }),
        metadata: {
          authorizationCode: payment.transaction?.authorizationCode,
          acquirerDocument: payment.transaction?.acquirerDocument,
          changeFor: payment.changeFor,
          brandCard: payment.brand,
          method: payment.method,
          methodInfo: payment.methodInfo,
          currency: payment.currency,
        },
      });
    });

    this.orderValidator.validateOrder(
      order,
      event,
      orderDetails,
      company,
      integrationInfo?.code,
    );

    // Dispatch creation event
    order.addDomainEvent(new OrderCreatedEvent(order));

    await this.orderRepository.create(order);

    this.logger.log(
      `Created order ${order.id} from OpenDelivery event ${event.eventId}`,
    );

    return { status: HttpStatus.ACCEPTED };
  }

  /**
   * Calculate delivery fee from otherFees
   */
  private getDeliveryFee(orderDetails: IOrderDetails): number {
    if (!orderDetails.otherFees) return 0;

    const deliveryFee = orderDetails.otherFees.filter(
      (fee) => fee.type === 'DELIVERY_FEE',
    );

    return deliveryFee.reduce(
      (acc, cur) => acc.add({ amount: cur.price.value }),
      new Amount(),
    ).float;
  }
}
