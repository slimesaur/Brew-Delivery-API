import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  FindByIdentifierParams,
  MenusRepository,
  PaginatedMenuResult,
  PaginationMenuParams,
} from '@/domain/application/repositories/menus-repository';
import { Menu, MenuDetails } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaMenuDetailsMapper } from '../mappers/prisma-menu-details.mapper';
import { PrismaMenuMapper } from '../mappers/prisma-menu.mapper';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

const includeRelations = {
  logo: true,
  smallLogo: true,
  favicon: true,
};

@Injectable()
export class PrismaMenusRepository implements MenusRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Menu | null> {
    const menu = await this.prisma.menu.findUnique({
      where: { id },
    });

    if (!menu) return null;
    return new PrismaMenuMapper().toDomain(menu);
  }

  async findBySlug(slug: string): Promise<MenuDetails | null> {
    const menu = await this.prisma.menu.findUnique({
      where: { slug, deleted_at: null },
      include: includeRelations,
    });

    if (!menu) return null;
    return PrismaMenuDetailsMapper.toDomain(menu);
  }

  async findByDomain(domain: string): Promise<MenuDetails | null> {
    const menu = await this.prisma.menu.findFirst({
      where: { domain, deleted_at: null },
      include: includeRelations,
    });

    if (!menu) return null;
    return PrismaMenuDetailsMapper.toDomain(menu);
  }

  async findByOrigin(origin: string): Promise<MenuDetails | null> {
    try {
      const url = new URL(origin);
      return this.findByDomain(url.hostname);
    } catch {
      return null;
    }
  }

  async findByIdentifier(
    params: FindByIdentifierParams,
  ): Promise<MenuDetails | null> {
    if (params.slug) {
      return this.findBySlug(params.slug);
    }
    if (params.domain) {
      return this.findByDomain(params.domain);
    }
    if (params.origin) {
      return this.findByOrigin(params.origin);
    }
    return null;
  }

  async findGeneralConfig(): Promise<MenuDetails | null> {
    const menu = await this.prisma.menu.findFirst({
      where: { company_id: null, deleted_at: null },
      include: includeRelations,
    });

    if (!menu) return null;
    return PrismaMenuDetailsMapper.toDomain(menu);
  }

  async findByCompanyId(companyId: string): Promise<MenuDetails | null> {
    const menu = await this.prisma.menu.findFirst({
      where: { company_id: companyId, deleted_at: null },
      include: includeRelations,
    });

    if (!menu) return null;
    return PrismaMenuDetailsMapper.toDomain(menu);
  }

  async findMany(params: PaginationMenuParams): Promise<PaginatedMenuResult> {
    const { page, limit, filter } = new PaginationParams(params);

    const where = await applyFilters<Prisma.MenuWhereInput>({
      appliedFiltersInput: {
        slug: filter?.slug,
        domain: filter?.domain,
        company_id: filter?.company_id,
        deleted_at: filter?.desactive ? new Date() : null,
      },
      availableFilters: {
        slug: async (slug) => ({
          slug: { contains: slug.filter as string, mode: 'insensitive' },
        }),
        domain: async (domain) => ({
          domain: { contains: domain.filter as string, mode: 'insensitive' },
        }),
        company_id: async (companyId) => ({
          company_id: companyId.filter as string,
        }),
        deleted_at: async (deletedAt) => ({
          deleted_at: deletedAt.filter !== null ? { not: null } : null,
        }),
      },
    });

    const menus = await this.prisma.menu.findMany({
      where,
      include: includeRelations,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { created_at: 'desc' },
    });

    const total = await this.prisma.menu.count({ where });

    return new PaginatedResult({
      total,
      data: menus.map((el) => PrismaMenuDetailsMapper.toDomain(el)),
      limit,
      page,
    });
  }

  async create(menu: Menu): Promise<void> {
    const data = new PrismaMenuMapper().toPrisma(menu);
    await this.prisma.menu.create({ data });
  }

  async save(menu: Menu): Promise<void> {
    const data = new PrismaMenuMapper().toPrisma(menu, true);
    await this.prisma.menu.update({
      where: { id: menu.id.toString() },
      data,
    });
  }

  async delete(menu: Menu): Promise<void> {
    await this.prisma.menu.delete({
      where: { id: menu.id.toString() },
    });
  }
}
