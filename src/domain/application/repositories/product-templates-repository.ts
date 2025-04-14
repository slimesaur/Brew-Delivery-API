import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { ProductTemplate } from '../../enterprise/entities';

export enum ProductTemplateFilters {
  sku = 'sku',
  ean = 'ean',
  name = 'name',
  id = 'id',
  desactive = 'desactive',
  category_id = 'category_id',
}

export enum ProductTemplateSort {
  name = 'name',
  sequence = 'sequence',
}

export type PaginationProductTemplateParams = PaginationParamsOptions<
  ProductTemplateFilters,
  ProductTemplateSort
>;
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
