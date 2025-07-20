import { left, right } from '@/core/either';
import { BadFormattedError, ResourceNotFoundError } from '@/core/errors';
import {
  DeliveryService,
  WebHookResponse,
} from '@/domain/application/delivery';
import {
  CompaniesRepository,
  OrdersRepository,
} from '@/domain/application/repositories';
import {
  Company,
  Order,
  OrderDeliveryStatus,
  OrderEvent,
} from '@/domain/enterprise/entities';
import { randomUUID } from 'node:crypto';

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
  updateDate: string;
  event: string;
  token: string;
  status: WebHookStatus;
}

const WEBHOOK_SAMPLE: WebHook = {
  uid: '4228df3a-a54a-40d7-b30f-1385eca4c3dd',
  updateDate: '2020-06-19T17:42:12Z',
  event: 'order_status_updated',
  token: '2b100082b90d4ad9b4fezzed960cf652',
  status: 'dispatched',
};

export class FakeDeliveryService implements DeliveryService {
  constructor(
    private companiesRepository: CompaniesRepository,
    private ordersRepository: OrdersRepository,
  ) {}

  async request(order: Order, company: Company): Promise<Order> {
    const hasId = Boolean(order.get('deliveryId'));

    if (hasId) {
      return order;
    }

    const token =
      company.get('addressNumber') === 'FAKE'
        ? null
        : company.get('addressNumber');

    if (!token) {
      const event = OrderEvent.create({
        code: 'FOODY_DELIVERY_TOKEN_MISSING',
        description: 'Company has no foodyToken',
        name: 'Foody Delivery Token Missing',
        orderId: order.id,
        externalId: company.id.toString(),
      });

      order.get('events').add(event);

      return order;
    }

    try {
      const number = order.get('deliveryNumber');

      if (number === '000') {
        throw new Error('Force Error to test error handling');
      }

      const uid = randomUUID();

      order.update({ deliveryId: uid, deliveryStatus: 'CREATED' });
    } catch (err) {
      const metadata: Record<string, any> = {
        payload: {
          id: order.id.toString(),
          company: company.id.toString(),
          token: token,
        },
        err,
      };

      const event = OrderEvent.create({
        code: 'FAKER_REQUEST_ERROR',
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

  async webhook(payload: unknown): WebHookResponse {
    const { uid, event, token, status } = payload as WebHook;

    if (!uid || !event || !token || !status) {
      return left(new BadFormattedError(payload, WEBHOOK_SAMPLE));
    }

    const order = await this.ordersRepository.findByDeliveryId(uid);

    if (!order) {
      return left(new ResourceNotFoundError('deliveryId', uid));
    }

    const company = await this.companiesRepository.findByIfoodId(token);

    if (!company) {
      return left(new ResourceNotFoundError('token', token));
    }

    const statusParsed = this.parseStatus(status);

    order.update({ deliveryStatus: statusParsed });

    return right(order);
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
