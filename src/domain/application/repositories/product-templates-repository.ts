import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { ProductTemplate } from '../../enterprise/entities';

export type PaginationProductTemplateParams = PaginationParamsOptions<{
  sku?: string | string[];
  name?: string;
  id?: string;
  active?: string;
  category_id?: string;
}>;
export type PaginatedProductTemplateResult = PaginatedResult<ProductTemplate>;

export abstract class ProductTemplatesRepository {
  abstract findById(id: string): Promise<ProductTemplate | null>;
  abstract findMany(
    params: PaginationProductTemplateParams,
  ): Promise<PaginatedProductTemplateResult>;
  abstract create(productTemplate: ProductTemplate): Promise<void>;
  abstract save(productTemplate: ProductTemplate): Promise<void>;
  abstract delete(productTemplate: ProductTemplate): Promise<void>;
}
