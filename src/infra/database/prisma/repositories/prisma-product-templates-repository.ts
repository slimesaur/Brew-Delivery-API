import { Injectable } from '@nestjs/common';
import { PaginatedResult } from '@/core/repositories/paginated-result';

import {
  ProductTemplatesRepository,
  PaginationProductTemplateParams,
} from '@/domain/application/repositories/product-templates-repository';

import { ProductTemplate } from '@/domain/enterprise/entities/product-template';

import { PrismaProductTemplateMapper } from '../mappers/prisma-product-template-mapper';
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

  async findMany({ limit, page }: PaginationProductTemplateParams) {
    const productTemplates = await this.prisma.productTemplate.findMany();

    const total = await this.prisma.productTemplate.count();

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
