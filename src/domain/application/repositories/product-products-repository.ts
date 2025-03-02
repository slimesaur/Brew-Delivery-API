import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { ProductProduct } from '../../enterprise/entities';

export type PaginationProductProductParams = PaginationParamsOptions<'', ''>;
export type PaginatedProductProductResult = PaginatedResult<ProductProduct>;

export abstract class ProductProductsRepository {
  abstract findById(id: string): Promise<ProductProduct | null>;
  abstract findMany(
    params: PaginationProductProductParams,
  ): Promise<PaginatedProductProductResult>;
  abstract create(productProduct: ProductProduct): Promise<void>;
  abstract save(productProduct: ProductProduct): Promise<void>;
  abstract delete(productProduct: ProductProduct): Promise<void>;
}
