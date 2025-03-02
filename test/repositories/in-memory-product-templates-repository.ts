import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  ProductTemplatesRepository,
  PaginationProductTemplateParams,
} from '@/domain/application/repositories/product-templates-repository';
import { ProductTemplate } from '@/domain/enterprise/entities';

export class InMemoryProductTemplatesRepository
  implements ProductTemplatesRepository
{
  public items: ProductTemplate[] = [];

  async findMany(params: PaginationProductTemplateParams) {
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

  async create(productTemplate: ProductTemplate) {
    this.items.push(productTemplate);
  }

  async delete(productTemplate: ProductTemplate): Promise<void> {
    this.items = this.items.filter(
      (item) => !item.id.equals(productTemplate.id),
    );
  }

  async findById(id: string): Promise<ProductTemplate | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async save(productTemplate: ProductTemplate): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(productTemplate.id) ? productTemplate : item,
    );
  }
}
