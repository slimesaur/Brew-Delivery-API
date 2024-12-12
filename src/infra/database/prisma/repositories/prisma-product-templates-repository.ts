import { PaginatedResult } from '@/core/repositories/paginated-result';
import {
  ProductTemplatesRepository,
  PaginationProductTemplateParams,
} from '@/domain/application/repositories/product-templates-repository';
import { ProductTemplate } from '@/domain/enterprise/entities/product-template';
import { Injectable } from '@nestjs/common';

import { PrismaProductTemplateMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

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
    });

    if (!productTemplate) {
      return null;
    }

    return PrismaProductTemplateMapper.toDomain(productTemplate);
  }

  async findMany({ limit, page, filter }: PaginationProductTemplateParams) {
    const sku = (
      Array.isArray(filter?.sku) ? filter.sku : [filter?.sku]
    ).filter(Boolean) as string[];

    const productTemplates = await this.prisma.productTemplate.findMany({
      take: limit,
      skip: (page - 1) * limit,
      where: {
        sku: sku?.length ? { in: sku } : undefined,
      },
    });

    const total = await this.prisma.productTemplate.count({
      where: {
        sku: sku?.length ? { in: sku } : undefined,
      },
    });

    return new PaginatedResult({
      total,
      data: productTemplates.map(PrismaProductTemplateMapper.toDomain),
      limit: limit,
      page: page,
    });
  }

  async save(productTemplate: ProductTemplate): Promise<void> {
    const data = PrismaProductTemplateMapper.toPrisma(productTemplate);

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
    const data = PrismaProductTemplateMapper.toPrisma(productTemplate);

    await this.prisma.productTemplate.create({
      data,
    });
  }
}
