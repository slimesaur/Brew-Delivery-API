import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  FindManyIntegrationsResult,
  IntegrationRepository,
  PaginationIntegrationParams,
} from '@/domain/application/repositories/integration-repository';
import { Integration } from '@/domain/enterprise/entities/integration';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaIntegrationMapper } from '../mappers/prisma-integration.mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaIntegrationRepository implements IntegrationRepository {
  constructor(private prisma: PrismaService) {}

  async create(integration: Integration): Promise<void> {
    const data = new PrismaIntegrationMapper().toPrisma(integration);

    await this.prisma.integration.create({
      data,
    });
  }

  async findById(id: string): Promise<Integration | null> {
    const integration = await this.prisma.integration.findUnique({
      where: { id },
    });

    if (!integration) {
      return null;
    }

    return new PrismaIntegrationMapper().toDomain(integration);
  }

  async findByExternalId(
    externalId: string,
    provider: string,
  ): Promise<Integration | null> {
    const integration = await this.prisma.integration.findFirst({
      where: {
        external_id: externalId,
        provider: provider,
        deleted_at: null,
        status: 'ACTIVE',
      },
    });

    if (!integration) {
      return null;
    }

    return new PrismaIntegrationMapper().toDomain(integration);
  }

  async findByCompanyAndProvider(
    companyId: string,
    provider: string,
  ): Promise<Integration[]> {
    const integrations = await this.prisma.integration.findMany({
      where: {
        company_id: companyId,
        provider: provider,
        deleted_at: null,
      },
      orderBy: { created_at: 'asc' },
    });

    const mapper = new PrismaIntegrationMapper();
    return integrations.map((i) => mapper.toDomain(i));
  }

  async findMany(
    params?: PaginationIntegrationParams,
  ): Promise<FindManyIntegrationsResult> {
    const { page, limit, filter, company, sort } = new PaginationParams(params);

    const where: Prisma.IntegrationWhereInput = {
      deleted_at: null,
    };

    if (filter?.deleted === 'true') {
      where.deleted_at = { not: null };
    }

    if (filter?.deleted === 'all') {
      delete where.deleted_at;
    }

    const companyFilter = company || filter?.companyId;
    if (companyFilter && typeof companyFilter === 'string') {
      where.company_id = companyFilter;
    }
    if (filter?.provider && typeof filter.provider === 'string') {
      where.provider = filter.provider;
    }
    if (filter?.status && typeof filter.status === 'string') {
      where.status = filter.status as Prisma.EnumIntegrationStatusFilter;
    }
    if (filter?.externalId && typeof filter.externalId === 'string') {
      where.external_id = filter.externalId;
    }

    const orderBy: Prisma.IntegrationOrderByWithRelationInput = {};
    if (sort?.createdAt) orderBy.created_at = sort.createdAt;
    if (sort?.name) orderBy.name = sort.name;
    if (sort?.updatedAt) orderBy.updated_at = sort.updatedAt;

    const [integrations, total] = await Promise.all([
      this.prisma.integration.findMany({
        where,
        orderBy:
          Object.keys(orderBy).length > 0 ? orderBy : { created_at: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.integration.count({ where }),
    ]);

    const mapper = new PrismaIntegrationMapper();

    return {
      integrations: integrations.map((i) => mapper.toDomain(i)),
      total,
    };
  }

  async save(integration: Integration): Promise<void> {
    const data = new PrismaIntegrationMapper().toPrisma(integration, true);

    await this.prisma.integration.update({
      where: { id: integration.id.toValue() },
      data,
    });
  }

  async delete(id: string): Promise<void> {
    await this.prisma.integration.delete({
      where: { id },
    });
  }

  async softDelete(id: string): Promise<void> {
    await this.prisma.integration.update({
      where: { id },
      data: { deleted_at: new Date() },
    });
  }
}
