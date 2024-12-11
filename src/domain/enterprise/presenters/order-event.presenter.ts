import { OrderEvent } from '@/domain/enterprise/entities';

export class Presenter {
  static serialize(orderEvent: OrderEvent) {
    return {
      id: orderEvent.id.toString(),
      order_id: orderEvent.get('orderId').toString(),
      code: orderEvent.get('code'),
      name: orderEvent.get('name'),
      description: orderEvent.get('description'),
      external_id: orderEvent.get('externalId'),
      metadata: orderEvent.get('metadata'),
      created_at: orderEvent.get('createdAt'),
    };
  }
}

export { OrderEvent as Model };
