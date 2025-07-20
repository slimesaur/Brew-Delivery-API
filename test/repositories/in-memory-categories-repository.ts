import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CategoriesRepository,
  PaginationCategoryParams,
} from '@/domain/application/repositories/categories-repository';
import { Category, CategoryDetails } from '@/domain/enterprise/entities';

export class InMemoryCategoriesRepository implements CategoriesRepository {
  public items: Category[] = [];

  async findMany(params: PaginationCategoryParams) {
    const { limit, page } = new PaginationParams(params);

    const start = (page - 1) * limit;
    const end = start + limit;
    const data = this.items.slice(start, end);

    return new PaginatedResult({
      data: data.map((item) =>
        CategoryDetails.create({
          categoryId: item.id,
          name: item.props.name,
          parentId: item.props.parentId ?? null,
          description: item.props.description ?? null,
          sequence: item.props.sequence ?? null,
          createdAt: item.props.createdAt,
          updatedAt: item.props.updatedAt,
        }),
      ),
      total: this.items.length,
      limit: limit,
      page: page,
    });
  }

  async findByName(name: string): Promise<Category | null> {
    return this.items.find((item) => item.props.name === name) || null;
  }

  findManyByIds(ids: string[]): Promise<Category[]> {
    const categories = this.items.filter((item) =>
      ids.includes(item.id.toString()),
    );

    return Promise.resolve(categories);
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

  async bulkUpdate(categories: Category[]): Promise<void> {
    this.items = this.items.map((item) => {
      const category = categories.find((c) => c.id.equals(item.id));
      return category || item;
    });
  }
}
