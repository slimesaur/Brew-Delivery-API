import axios, { AxiosInstance } from 'axios';

import { Injectable, Logger } from '@nestjs/common';

import { Freight } from '@/domain/application/delivery';
import { Company, Order, OrderEvent } from '@/domain/enterprise/entities';
import { EnvService } from '@/infra/env/env.service';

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
export class FoodyDeliveryFreight implements Freight {
  private readonly api: AxiosInstance;
  private readonly logger = new Logger(FoodyDeliveryFreight.name);

  constructor(private envService: EnvService) {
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

    const token = company.get('foodyToken');

    if (!token) {
      const event = OrderEvent.create({
        code: 'FOODY_DELIVERY_TOKEN_MISSING',
        description: 'Company has no foodyToken',
        name: 'Foody Delivery Token Missing',
        orderId: order.id,
        externalId: company.id.toString(),
      });

      order.get('events').add(event);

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
      const response = await this.api.post('/orders', payload, {
        headers: {
          Authorization: token,
        },
      });

      const uid = response.data.uid;

      order.update({ deliveryId: uid });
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

      const event = OrderEvent.create({
        code: 'FOODY_DELIVERY_REQUEST_ERROR',
        name: 'Error on create delivery in Foody Delivery',
        description: 'Error on create delivery in Foody Delivery',
        orderId: order.id,
        externalId: company.id.toString(),
        metadata,
      });

      order.get('events').add(event);
    }

    return order;
  }
}
