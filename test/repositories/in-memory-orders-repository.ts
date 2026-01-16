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
    const { page, limit, filter, company } = new PaginationParams(params);

    let filteredItems = this.items;

    if (filter?.clientId) {
      filteredItems = filteredItems.filter(
        (item) => item.get('clientId')?.toString() === filter.clientId,
      );
    }

    if (company) {
      filteredItems = filteredItems.filter(
        (item) => item.get('companyId')?.toString() === company,
      );
    }

    if (filter?.status) {
      const statuses = Array.isArray(filter.status)
        ? filter.status
        : [filter.status];
      filteredItems = filteredItems.filter((item) =>
        statuses.includes(item.get('status')),
      );
    }

    const start = (page - 1) * limit;
    const end = start + limit;
    const data = filteredItems.slice(start, end);

    return new PaginatedResult({
      data: data,
      total: filteredItems.length,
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

  async updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void> {
    // Update all order user references
    this.items = this.items.map((order) => {
      const currentData = order;

      let needsUpdate = false;
      const updates: any = {};

      if (currentData.props.clientId?.toString() === oldUserId) {
        updates.clientId = new UniqueEntityID(newUserId);
        needsUpdate = true;
      }
      if (currentData.props.createdBy?.toString() === oldUserId) {
        updates.createdBy = new UniqueEntityID(newUserId);
        needsUpdate = true;
      }
      if (currentData.props.approvedBy?.toString() === oldUserId) {
        updates.approvedBy = new UniqueEntityID(newUserId);
        needsUpdate = true;
      }
      if (currentData.props.rejectedBy?.toString() === oldUserId) {
        updates.rejectedBy = new UniqueEntityID(newUserId);
        needsUpdate = true;
      }
      if (currentData.props.cancelledBy?.toString() === oldUserId) {
        updates.cancelledBy = new UniqueEntityID(newUserId);
        needsUpdate = true;
      }

      if (needsUpdate) {
        order.update(updates);
      }

      return order;
    });
  }
}
