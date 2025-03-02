import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  OrdersRepository,
  PaginationOrderParams,
} from '@/domain/application/repositories/orders-repository';
import { Order } from '@/domain/enterprise/entities';

export class InMemoryOrdersRepository implements OrdersRepository {
  public items: Order[] = [];

  async findMany(params: PaginationOrderParams) {
    const { page, limit } = new PaginationParams(params);

    const start = (page - 1) * limit;
    const end = start + limit;
    const data = this.items.slice(start, end);

    return new PaginatedResult({
      data: data,
      total: this.items.length,
      limit: limit,
      page: page,
    });
  }

  async findByDeliveryId(deliveryId: string): Promise<Order | null> {
    return (
      this.items.find((item) => item.get('deliveryId') === deliveryId) || null
    );
  }

  async findByExternalId(externalId: string): Promise<Order | null> {
    return (
      this.items.find((item) => item.get('externalId') === externalId) || null
    );
  }

  async create(order: Order) {
    this.items.push(order);
  }

  async delete(order: Order): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(order.id));
  }

  async findById(id: string): Promise<Order | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async save(order: Order): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(order.id) ? order : item,
    );
  }
}
