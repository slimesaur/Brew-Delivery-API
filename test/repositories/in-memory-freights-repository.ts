import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  FreightsRepository,
  PaginationFreightParams,
} from '@/domain/application/repositories/freights-repository';
import { Freight } from '@/domain/enterprise/entities';

export class InMemoryFreightsRepository implements FreightsRepository {
  public items: Freight[] = [];

  async findMany(params: PaginationFreightParams) {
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

  async findByCompanyId(companyId?: string): Promise<Freight | null> {
    return (
      this.items.find(
        (item) => companyId === item.props.companyId?.toString(),
      ) || null
    );
  }

  async create(freight: Freight) {
    this.items.push(freight);
  }

  async delete(freight: Freight): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(freight.id));
  }

  async findById(id: string): Promise<Freight | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async save(freight: Freight): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(freight.id) ? freight : item,
    );
  }
}
