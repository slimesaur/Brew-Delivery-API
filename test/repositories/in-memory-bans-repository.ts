import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  BansRepository,
  PaginationBanParams,
} from '@/domain/application/repositories/bans-repository';
import { Ban } from '@/domain/enterprise/entities';

export class InMemoryBansRepository implements BansRepository {
  public items: Ban[] = [];

  async isBanned(...params: string[]): Promise<boolean> {
    return this.items.some((item) => params.includes(item.props.value));
  }

  async findMany(params: PaginationBanParams) {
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

  async create(ban: Ban) {
    this.items.push(ban);
  }

  async delete(ban: Ban): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(ban.id));
  }

  async findById(id: string): Promise<Ban | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async findByValue(value: string): Promise<Ban | null> {
    return this.items.find((item) => item.props.value === value) || null;
  }

  async save(ban: Ban): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(ban.id) ? ban : item,
    );
  }

  async updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void> {
    this.items = this.items.map((ban) => {
      if (ban.props.createdBy.toString() === oldUserId) {
        ban.update({ createdBy: new UniqueEntityID(newUserId) });
      }
      return ban;
    });
  }
}
