import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  BannersRepository,
  PaginationBannerParams,
} from '@/domain/application/repositories/banners-repository';
import { Banner } from '@/domain/enterprise/entities';

export class InMemoryBannersRepository implements BannersRepository {
  public items: Banner[] = [];

  async findMany(params: PaginationBannerParams) {
    const { limit, page } = new PaginationParams(params);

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

  async create(banner: Banner) {
    this.items.push(banner);
  }

  async delete(banner: Banner): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(banner.id));
  }

  async findById(id: string): Promise<Banner | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async save(banner: Banner): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(banner.id) ? banner : item,
    );
  }
}
