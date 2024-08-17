import { PaginatedResult } from '@/core/repositories/paginated-result';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  BannersRepository,
  PaginationBannerParams,
} from '@/domain/application/repositories/banners-repository';
import { Banner } from '@/domain/enterprise/entities';

export class InMemoryBannersRepository implements BannersRepository {
  public items: Banner[] = [];

  async findMany({ limit, page }: PaginationBannerParams) {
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
    this.items = this.items.map((item) =>
      item.id.equals(banner.id) ? banner : item,
    );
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
