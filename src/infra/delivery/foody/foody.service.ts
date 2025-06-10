import { left, right } from '@/core/either';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import {
  DeliveryService,
  WebHookResponse,
} from '@/domain/application/delivery';
import { AuthIntegration } from '@/domain/application/integrations';
import {
  CompaniesRepository,
  OrdersRepository,
} from '@/domain/application/repositories';
import {
  Company,
  Order,
  OrderDeliveryStatus,
} from '@/domain/enterprise/entities';
import { EnvService } from '@/infra/env/env.service';
import { Injectable, Logger } from '@nestjs/common';
import axios, { AxiosInstance } from 'axios';

type WebHookStatus =
  | 'open'
  | 'ready'
  | 'dispatched'
  | 'accepted'
  | 'onGoing'
  | 'delivered'
  | 'closed'
  | 'cancelled'
  | 'rejected';

interface WebHook {
  uid: string;
  updateDate: string; // yyyy-MM-dd'T'HH:mm:ssXXX
  event: string;
  token: string;
  status: WebHookStatus;
  company: string; // injected
}

const WEBHOOK_SAMPLE: Omit<WebHook, 'company'> = {
  uid: '4228df3a-a54a-40d7-b30f-1385eca4c3dd',
  updateDate: '2020-06-19T17:42:12Z',
  event: 'order_status_updated',
  token: '2b100082b90d4ad9b4fezzed960cf652',
  status: 'dispatched',
};
interface Payload {
  id: string;
  date?: string; // yyyy-MM-dd'T'HH:mm:ssXXX
  status: 'open' | 'ready';
  deliveryFee?: number;
  paymentMethod?:
    | 'money'
    | 'card'
    | 'online'
    | 'on_credit'
    | 'pix'
    | 'e_wallet';
  notes?: string;
  courierFee?: number;
  orderTotal?: number;
  orderDetails?: string; // used to store order lines ex: 1x pizza 10.5, \n 2x coke 1.5
  ifoodLocalizer?: string;
  deliveryPoint: {
    address: string; // [logradouro],[número],[bairro]
    postalCode?: string; // 00000-000 ou 00000000
    complement?: string;

    coordinates?: {
      // use address or coordinates with street, houseNumber, city, region and country
      lat: number;
      lng: number;
    };
    street?: string;
    houseNumber?: string;
    city?: string;
    region?: string;
    country?: string;
  };
  customer?: {
    customerPhone?: string; //+[pais][cidade][número]
    customerName?: string;
    customerEmail?: string;
  };
}

@Injectable()
export class FoodyDeliveryService implements DeliveryService {
  private readonly api: AxiosInstance;
  private readonly logger = new Logger(FoodyDeliveryService.name);

  constructor(
    private envService: EnvService,
    private companiesRepository: CompaniesRepository,
    private ordersRepository: OrdersRepository,
    private authIntegrations: AuthIntegration,
  ) {
    this.api = axios.create({
      baseURL: this.envService.get('FOODY_DELIVERY_URL'),
    });
  }

  async request(order: Order, company: Company): Promise<Order> {
    const hasId = Boolean(order.get('deliveryId'));

    if (hasId) {
      this.logger.debug(`Order ${order.id.toString()} already has deliveryId`);
      return order;
    }

    const auth = await this.authIntegrations.authenticate({
      provider: 'foody-delivery',
      company,
    });

    const token = auth?.metadata?.token;

    if (!token) {
      order.addEvent({
        code: 'FOODY_DELIVERY_TOKEN_MISSING',
        description: 'Company has no foodyToken',
        name: 'Foody Delivery Token Missing',
        externalId: company.id.toString(),
        processed: true,
      });

      this.logger.warn(
        `Company ${company.id.toString()} - ${company.get('name')} has no foodyToken`,
      );

      return order;
    }

    const lines = order.get('lines').getItems();
    let address = order.get('deliveryAddress');
    address += `, ${order.get('deliveryNumber')}`;
    address += `, ${order.get('deliveryNeighborhood')}`;

    const payload: Payload = {
      id: order.id.toString(),
      status: 'open',
      deliveryFee: order.get('deliveryFee').float,
      // paymentMethod: 'money',
      notes: order.get('observation') || '',
      orderTotal: order.get('total').float,
      orderDetails: lines
        .map(
          (line) =>
            `${line.get('quantity')}x ${line.get('name')}, ${line.get('total').float}`,
        )
        .join('\n'),
      deliveryPoint: {
        address,
        street: order.get('deliveryAddress'),
        houseNumber: order.get('deliveryNumber'),
        city: order.get('deliveryCity'),
        region: order.get('deliveryState'),
        country: order.get('deliveryCountry'),
      },
      customer: {
        customerPhone: order.get('contactPhone'),
        customerName: order.get('clientName'),
        customerEmail: order.get('clientName'),
      },
    };

    try {
      this.logger.log(
        `Requesting delivery to ${order.id.toString()} with ${JSON.stringify(payload)}`,
      );
      const response = await this.api.post('/orders', payload, {
        headers: {
          Authorization: token,
        },
      });

      this.logger.log(
        `Delivery requested to ${order.id.toString()} with ${JSON.stringify(response.data)}`,
      );

      const uid = response.data.uid;

      order.update({ deliveryId: uid, deliveryStatus: 'CREATED' });
    } catch (err) {
      this.logger.error(
        `Error on request delivery to ${order.id.toString()} with company ${company.id.toString()}`,
      );
      this.logger.error(err);

      const metadata: Record<string, any> = {
        payload,
      };

      if (axios.isAxiosError(err)) {
        metadata.data = err.response?.data;
        metadata.status = err.response?.status;
        metadata.token = token;
      } else {
        metadata.error = err;
      }

      order.addEvent({
        code: 'FOODY_DELIVERY_REQUEST_ERROR',
        name: 'Error on create delivery in Foody Delivery',
        description: 'Error on create delivery in Foody Delivery',
        externalId: company.id.toString(),
        processed: true,
        metadata,
      });
    }

    return order;
  }

  async webhook(
    _headers: Record<string, string>,
    _queryParams: Record<string, string>,
    payload: any,
  ): WebHookResponse {
    const {
      uid,
      event,
      token,
      status,
      company: companyId,
    } = payload as WebHook;

    this.logger.log(`Webhook received: ${JSON.stringify(payload)}`);

    if (!uid || !event || !token || !status) {
      this.logger.log(
        `Webhook invalid to Foody Delivery: ${JSON.stringify(payload)}`,
      );
      return left(new BadFormattedError(payload, WEBHOOK_SAMPLE));
    }

    if (companyId && event === 'hook_test') {
      const company = await this.companiesRepository.findById(companyId);

      if (!company) {
        this.logger.log(`Company not found with deliveryId: ${uid}`);
        return left(new ResourceNotFoundError('deliveryId', uid));
      }

      const isValid = await this.authIntegrations.callback({
        provider: 'foody_delivery',
        company,
        queryParams: { token },
      });

      if (!isValid) {
        this.logger.log(`Company not found with token: ${token}`);
        return left(new ResourceNotFoundError('token', token));
      }

      return right({} as Order);
    } else {
      const order = await this.ordersRepository.findByDeliveryId(uid);

      if (!order) {
        this.logger.log(`Order not found with deliveryId: ${uid}`);
        return left(new ResourceNotFoundError('deliveryId', uid));
      }

      const company = await this.companiesRepository.findById(
        order.get('companyId').toString(),
      );

      if (!company) {
        this.logger.log(`Company not found with deliveryId: ${uid}`);
        return left(new ResourceNotFoundError('deliveryId', uid));
      }

      const isValid = await this.authIntegrations.callback({
        provider: 'foody_delivery',
        company,
        queryParams: { token },
      });

      if (!isValid) {
        this.logger.log(`Company not found with token: ${token}`);
        return left(new ResourceNotFoundError('token', token));
      }

      const statusParsed = this.parseStatus(status);

      this.logger.log(
        `Order ${order.id.toString()} delivery status updated to ${status}`,
      );

      order.update({ deliveryStatus: statusParsed });

      return right(order);
    }
  }

  private parseStatus(status: WebHookStatus): OrderDeliveryStatus {
    switch (status) {
      case 'open':
        return 'CREATED';
      case 'ready':
        return 'PENDING';
      case 'dispatched':
        return 'ON_GOING';
      case 'accepted':
        return 'PENDING';
      case 'onGoing':
        return 'ON_GOING';
      case 'delivered':
        return 'DELIVERED';
      case 'closed':
        return 'DELIVERED';
      case 'cancelled':
        return 'CANCELLED';
      case 'rejected':
        return 'REJECTED';
    }
  }
}
