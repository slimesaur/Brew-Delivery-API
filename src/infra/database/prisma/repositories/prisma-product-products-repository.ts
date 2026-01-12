import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  ProductProductsRepository,
  PaginationProductProductParams,
} from '@/domain/application/repositories/product-products-repository';
import { ProductProduct } from '@/domain/enterprise/entities/product-product';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import {
  PrismaProductDetailMapper,
  PrismaProductProductMapper,
} from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

interface CustomProductTemplateWhereInput
  extends Prisma.ProductTemplateWhereInput {
  search?: any;
}

@Injectable()
export class PrismaProductProductsRepository
  implements ProductProductsRepository
{
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<ProductProduct | null> {
    const productProduct = await this.prisma.productProduct.findUnique({
      where: {
        id,
      },
    });

    if (!productProduct) {
      return null;
    }

    return new PrismaProductProductMapper().toDomain(productProduct);
  }

  async findMany(params: PaginationProductProductParams) {
    const { limit, page, search, filter, sort, company } = new PaginationParams(
      params,
    );

    const sku = (
      Array.isArray(filter?.sku) ? filter.sku : [filter?.sku]
    ).filter(Boolean) as string[];

    const company_id = String(company || filter?.company_id || '');

    const where = await applyFilters<CustomProductTemplateWhereInput>({
      appliedFiltersInput: {
        search: search,
        name: filter?.name,
        id: filter?.id,
        category_id: filter?.category_id,
        sku: sku?.length ? 'fiil' : undefined,
        deleted_at: filter?.desactive ? new Date() : null,
      },
      defaultFilters: {
        deleted_at: async () => ({
          AND: {
            deleted_at: null,
            products: {
              every: {
                active: filter?.desactive ? false : true,
              },
            },
          },
        }),
      },
      availableFilters: {
        search: async (searchParam) => ({
          OR: [
            {
              name: {
                contains: searchParam.filter as string,
                mode: 'insensitive',
              },
            },
            {
              sku: {
                contains: searchParam.filter as string,
                mode: 'insensitive',
              },
            },
            {
              ean: {
                contains: searchParam.filter as string,
                mode: 'insensitive',
              },
            },
          ],
        }),
        id: async (id) => ({
          AND: [
            {
              id: Array.isArray(id.filter)
                ? { in: id.filter }
                : (id.filter as string),
            },
          ],
        }),
        name: async (name) => ({
          OR: [
            {
              name: {
                contains: name.filter as string,
                mode: 'insensitive',
              },
            },
          ],
        }),
        sku: async () => ({
          OR: [
            {
              sku: {
                in: sku,
              },
            },
          ],
        }),
        category_id: async (category_id) => ({
          OR: [
            {
              category_id: Array.isArray(category_id.filter)
                ? { in: category_id.filter }
                : (category_id.filter as string),
            },
            {
              category: {
                parent_id: Array.isArray(category_id.filter)
                  ? { in: category_id.filter }
                  : (category_id.filter as string),
              },
            },
          ],
        }),
      },
    });

    const productProducts = await this.prisma.productTemplate.findMany({
      where,
      take: limit,
      skip: (page - 1) * limit,
      orderBy: sort,
      include: {
        attachment: true,
        products: {
          where: {
            company_id: company_id || undefined,
          },
          take: 1,
        },
      },
    });

    const total = await this.prisma.productTemplate.count({
      where,
    });

    const mapper = new PrismaProductDetailMapper();

    return new PaginatedResult({
      total,
      data: productProducts.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async save(productProduct: ProductProduct): Promise<void> {
    const data = new PrismaProductProductMapper().toPrisma(
      productProduct,
      true,
    );

    await this.prisma.productProduct.update({
      where: {
        id: productProduct.id.toString(),
      },
      data,
    });
  }

  async delete(productProduct: ProductProduct): Promise<void> {
    await this.prisma.productProduct.delete({
      where: {
        id: productProduct.id.toString(),
      },
    });
  }

  async create(productProduct: ProductProduct): Promise<void> {
    const data = new PrismaProductProductMapper().toPrisma(productProduct);

    await this.prisma.productProduct.create({
      data,
    });
  }
}
