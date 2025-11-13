import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  ProductTemplatesRepository,
  PaginationProductTemplateParams,
} from '@/domain/application/repositories/product-templates-repository';
import { ProductTemplate } from '@/domain/enterprise/entities/product-template';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaProductTemplateMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

interface CustomProductTemplateWhereInput
  extends Prisma.ProductTemplateWhereInput {
  search?: any;
}

@Injectable()
export class PrismaProductTemplatesRepository
  implements ProductTemplatesRepository
{
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<ProductTemplate | null> {
    const productTemplate = await this.prisma.productTemplate.findUnique({
      where: {
        id,
      },
      include: {
        attachment: true,
      },
    });

    if (!productTemplate) {
      return null;
    }

    return new PrismaProductTemplateMapper().toDomain(productTemplate);
  }

  async findMany(params: PaginationProductTemplateParams) {
    const { limit, page, search, filter, sort } = new PaginationParams(params);

    const sku = (
      Array.isArray(filter?.sku) ? filter.sku : [filter?.sku]
    ).filter(Boolean) as string[];
    const ean = (
      Array.isArray(filter?.ean) ? filter.ean : [filter?.ean]
    ).filter(Boolean) as string[];

    const where = await applyFilters<CustomProductTemplateWhereInput>({
      appliedFiltersInput: {
        search: search,
        name: filter?.name,
        id: filter?.id,
        category_id: filter?.category_id,
        sku: sku?.length ? 'fill' : undefined,
        ean: ean?.length ? 'fill' : undefined,
        deleted_at: filter?.desactive ? new Date() : null,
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
        deleted_at: async (active) => ({
          AND: [{ deleted_at: active.filter === null ? null : { not: null } }],
        }),
        id: async (id) => ({
          AND: [
            {
              id: id.filter as string,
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
        ean: async () => ({
          OR: [
            {
              ean: {
                in: ean,
              },
            },
          ],
        }),
        category_id: async (category_id) => ({
          OR: [
            {
              category_id: category_id.filter as string,
            },
            {
              category: {
                parent_id: category_id?.filter as string,
              },
            },
          ],
        }),
      },
    });

    const productTemplates = await this.prisma.productTemplate.findMany({
      take: limit,
      skip: (page - 1) * limit,
      where,
      orderBy: sort,
      include: {
        attachment: true,
      },
    });

    const total = await this.prisma.productTemplate.count({
      where,
    });

    const mapper = new PrismaProductTemplateMapper();

    return new PaginatedResult({
      total,
      data: productTemplates.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async save(productTemplate: ProductTemplate): Promise<void> {
    const data = new PrismaProductTemplateMapper().toPrisma(
      productTemplate,
      true,
    );

    await this.prisma.productTemplate.update({
      where: {
        id: productTemplate.id.toString(),
      },
      data,
    });
  }

  async delete(productTemplate: ProductTemplate): Promise<void> {
    await this.prisma.productTemplate.delete({
      where: {
        id: productTemplate.id.toString(),
      },
    });
  }

  async create(productTemplate: ProductTemplate): Promise<void> {
    const data = new PrismaProductTemplateMapper().toPrisma(productTemplate);

    await this.prisma.productTemplate.create({
      data,
    });
  }
}
