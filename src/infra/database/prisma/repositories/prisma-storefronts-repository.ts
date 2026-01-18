import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  FindByIdentifierParams,
  StorefrontsRepository,
  PaginatedStorefrontResult,
  PaginationStorefrontParams,
} from '@/domain/application/repositories/storefronts-repository';
import { Storefront, StorefrontDetails } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaStorefrontDetailsMapper } from '../mappers/prisma-storefront-details.mapper';
import { PrismaStorefrontMapper } from '../mappers/prisma-storefront.mapper';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

const includeRelations = {
  logo: true,
  smallLogo: true,
  favicon: true,
};

@Injectable()
export class PrismaStorefrontsRepository implements StorefrontsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Storefront | null> {
    const storefront = await this.prisma.storefront.findUnique({
      where: { id },
    });

    if (!storefront) return null;
    return new PrismaStorefrontMapper().toDomain(storefront);
  }

  async findBySlug(slug: string): Promise<StorefrontDetails | null> {
    const storefront = await this.prisma.storefront.findUnique({
      where: { slug, deleted_at: null },
      include: includeRelations,
    });

    if (!storefront) return null;
    return PrismaStorefrontDetailsMapper.toDomain(storefront);
  }

  async findByDomain(domain: string): Promise<StorefrontDetails | null> {
    const storefront = await this.prisma.storefront.findFirst({
      where: { domain, deleted_at: null },
      include: includeRelations,
    });

    if (!storefront) return null;
    return PrismaStorefrontDetailsMapper.toDomain(storefront);
  }

  async findByOrigin(origin: string): Promise<StorefrontDetails | null> {
    try {
      const url = new URL(origin);
      return this.findByDomain(url.hostname);
    } catch {
      return null;
    }
  }

  async findByIdentifier(
    params: FindByIdentifierParams,
  ): Promise<StorefrontDetails | null> {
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

  async findGeneralConfig(): Promise<StorefrontDetails | null> {
    const storefront = await this.prisma.storefront.findFirst({
      where: { company_id: null, deleted_at: null },
      include: includeRelations,
    });

    if (!storefront) return null;
    return PrismaStorefrontDetailsMapper.toDomain(storefront);
  }

  async findByCompanyId(companyId: string): Promise<StorefrontDetails | null> {
    const storefront = await this.prisma.storefront.findFirst({
      where: { company_id: companyId, deleted_at: null },
      include: includeRelations,
    });

    if (!storefront) return null;
    return PrismaStorefrontDetailsMapper.toDomain(storefront);
  }

  async findMany(
    params: PaginationStorefrontParams,
  ): Promise<PaginatedStorefrontResult> {
    const { page, limit, filter } = new PaginationParams(params);

    const where = await applyFilters<Prisma.StorefrontWhereInput>({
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

    const storefronts = await this.prisma.storefront.findMany({
      where,
      include: includeRelations,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { created_at: 'desc' },
    });

    const total = await this.prisma.storefront.count({ where });

    return new PaginatedResult({
      total,
      data: storefronts.map((el) => PrismaStorefrontDetailsMapper.toDomain(el)),
      limit,
      page,
    });
  }

  async create(storefront: Storefront): Promise<void> {
    const data = new PrismaStorefrontMapper().toPrisma(storefront);
    await this.prisma.storefront.create({ data });
  }

  async save(storefront: Storefront): Promise<void> {
    const data = new PrismaStorefrontMapper().toPrisma(storefront, true);
    await this.prisma.storefront.update({
      where: { id: storefront.id.toString() },
      data,
    });
  }

  async delete(storefront: Storefront): Promise<void> {
    await this.prisma.storefront.delete({
      where: { id: storefront.id.toString() },
    });
  }
}
