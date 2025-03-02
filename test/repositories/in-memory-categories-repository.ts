import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CategoriesRepository,
  PaginationCategoryParams,
} from '@/domain/application/repositories/categories-repository';
import { Category } from '@/domain/enterprise/entities';

export class InMemoryCategoriesRepository implements CategoriesRepository {
  public items: Category[] = [];

  async findMany(params: PaginationCategoryParams) {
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

  async create(category: Category) {
    this.items.push(category);
  }

  async delete(category: Category): Promise<void> {
    this.items = this.items.filter((item) => !item.id.equals(category.id));
  }

  async findById(id: string): Promise<Category | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async save(category: Category): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(category.id) ? category : item,
    );
  }
}
