import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { ProductDetails, ProductProduct } from '../../enterprise/entities';

export enum ProductProductFilters {
  sku = 'sku',
  name = 'name',
  id = 'id',
  desactive = 'desactive',
  category_id = 'category_id',
  company_id = 'company_id',
}

export enum ProductProductSort {
  name = 'name',
  sequence = 'sequence',
}

export type PaginationProductProductParams = PaginationParamsOptions<
  ProductProductFilters,
  ProductProductSort
>;
export type PaginatedProductProductResult = PaginatedResult<ProductDetails>;

export abstract class ProductProductsRepository {
  abstract findById(id: string): Promise<ProductProduct | null>;
  abstract findMany(
    params: PaginationProductProductParams,
  ): Promise<PaginatedProductProductResult>;
  abstract create(productProduct: ProductProduct): Promise<void>;
  abstract save(productProduct: ProductProduct): Promise<void>;
  abstract delete(productProduct: ProductProduct): Promise<void>;
}
