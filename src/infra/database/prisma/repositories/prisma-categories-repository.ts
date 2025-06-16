import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CategoriesRepository,
  PaginationCategoryParams,
} from '@/domain/application/repositories/categories-repository';
import { Category } from '@/domain/enterprise/entities/category';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaCategoryDetailMapper, PrismaCategoryMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

@Injectable()
export class PrismaCategoriesRepository implements CategoriesRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Category | null> {
    const category = await this.prisma.category.findUnique({
      where: {
        id,
      },
      include: {
        image: true,
        selected_image: true,
      },
    });

    if (!category) {
      return null;
    }

    return new PrismaCategoryMapper().toDomain(category);
  }

  async findByName(name: string): Promise<Category | null> {
    const category = await this.prisma.category.findFirst({
      where: {
        name,
      },
      include: {
        image: true,
        selected_image: true,
      },
    });

    if (!category) {
      return null;
    }

    return new PrismaCategoryMapper().toDomain(category);
  }

  async findManyByIds(ids: string[]): Promise<Category[]> {
    const categories = await this.prisma.category.findMany({
      where: {
        id: {
          in: ids,
        },
      },
      include: {
        image: true,
        selected_image: true,
      },
    });

    const mapper = new PrismaCategoryMapper();

    return categories.map((el) => mapper.toDomain(el));
  }

  async findMany(params: PaginationCategoryParams) {
    const { limit, page, filter } = new PaginationParams(params);

    const where = await applyFilters<Prisma.CategoryWhereInput>({
      appliedFiltersInput: {
        name: filter?.name,
        parent_id: filter?.parentId,
        deleted_at: filter?.desactive ? new Date() : null,
      },
      availableFilters: {
        deleted_at: async (active) => ({
          AND: [{ deleted_at: active.filter === null ? null : { not: null } }],
        }),
        name: async (name) => ({
          OR: [{ name: { contains: name.filter as string } }],
        }),
        parent_id: async (parentId) => ({
          AND: [{ parent_id: parentId.filter as string | null }],
        }),
      },
    });

    const categories = await this.prisma.category.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { sequence: 'asc' },
      include: {
        selected_image: true,
        image: true,
      },
    });

    const total = await this.prisma.category.count({ where });

    const mapper = new PrismaCategoryDetailMapper();

    return new PaginatedResult({
      total,
      data: categories.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async bulkUpdate(categories: Category[]): Promise<void> {
    const updates = categories.map((category) => {
      const data = new PrismaCategoryMapper().toPrisma(category, true);

      return this.prisma.category.update({
        where: { id: category.id.toString() },
        data,
      });
    });

    await Promise.all(updates);
  }

  async save(category: Category): Promise<void> {
    const data = new PrismaCategoryMapper().toPrisma(category, true);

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
    const data = new PrismaCategoryMapper().toPrisma(category);

    await this.prisma.category.create({
      data,
    });
  }
}
