import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CategoriesRepository,
  PaginationCategoryParams,
} from '@/domain/application/repositories/categories-repository';
import { Category } from '@/domain/enterprise/entities/category';
import { Injectable } from '@nestjs/common';

import { PrismaCategoryDetailMapper, PrismaCategoryMapper } from '../mappers';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaCategoriesRepository implements CategoriesRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Category | null> {
    const category = await this.prisma.category.findUnique({
      where: {
        id,
      },
    });

    if (!category) {
      return null;
    }

    return PrismaCategoryMapper.toDomain(category);
  }

  async findMany(params: PaginationCategoryParams) {
    const { limit, page } = new PaginationParams(params);

    const categories = await this.prisma.category.findMany({
      include: {
        selected_image: true,
        image: true,
      },
    });

    const total = await this.prisma.category.count();

    return new PaginatedResult({
      total,
      data: categories.map(PrismaCategoryDetailMapper.toDomain),
      limit: limit,
      page: page,
    });
  }

  async save(category: Category): Promise<void> {
    const data = PrismaCategoryMapper.toPrisma(category);

    await this.prisma.category.update({
      where: {
        id: category.id.toString(),
      },
      data,
    });
  }

  async delete(category: Category): Promise<void> {
    await this.prisma.category.delete({
      where: {
        id: category.id.toString(),
      },
    });
  }

  async create(category: Category): Promise<void> {
    const data = PrismaCategoryMapper.toPrisma(category);

    await this.prisma.category.create({
      data,
    });
  }
}
