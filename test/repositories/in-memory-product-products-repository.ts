import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  ProductProductsRepository,
  PaginationProductProductParams,
} from '@/domain/application/repositories/product-products-repository';
import { ProductDetails, ProductProduct } from '@/domain/enterprise/entities';

export class InMemoryProductProductsRepository
  implements ProductProductsRepository
{
  public items: ProductProduct[] = [];

  async findMany(params: PaginationProductProductParams) {
    const { page, limit } = new PaginationParams(params);

    const start = (page - 1) * limit;
    const end = start + limit;
    const data = this.items.slice(start, end);

    return new PaginatedResult({
      data: data.map((item) =>
        ProductDetails.create({
          id: item.id,
          companyId: item.props.companyId,
          productTemplateId: item.props.productTemplateId,
          price: item.props.price,
          active: item.props.active,
          name: '',
          standardPrice: item.props.price,
          metadata: item.props.metadata,
          createdAt: item.props.createdAt,
        }),
      ),
      total: this.items.length,
      limit: limit,
      page: page,
    });
  }

  async create(productProduct: ProductProduct) {
    this.items.push(productProduct);
  }

  async delete(productProduct: ProductProduct): Promise<void> {
    this.items = this.items.filter(
      (item) => !item.id.equals(productProduct.id),
    );
  }

  async findById(id: string): Promise<ProductProduct | null> {
    return (
      this.items.find((item) => item.id.equals(new UniqueEntityID(id))) || null
    );
  }

  async save(productProduct: ProductProduct): Promise<void> {
    this.items = this.items.map((item) =>
      item.id.equals(productProduct.id) ? productProduct : item,
    );
  }
}
