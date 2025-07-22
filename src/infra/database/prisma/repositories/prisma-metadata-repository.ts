import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  MetadataRepository,
  PaginationMetadataParams,
} from '@/domain/application/repositories/metadata-repository';
import { Metadata } from '@/domain/enterprise/entities/metadata';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaMetadataMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

interface CustomMetadataWhereInput extends Prisma.MetadataWhereInput {
  equal?: any;
  contains?: any;
  starts_with?: any;
  ends_with?: any;
  array_contains?: any;
}

@Injectable()
export class PrismaMetadataRepository implements MetadataRepository {
  constructor(private prisma: PrismaService) {}

  async create(metadata: Metadata): Promise<void> {
    const data = new PrismaMetadataMapper().toPrisma(metadata);

    await this.prisma.metadata.create({
      data,
    });
  }

  async findById(id: string): Promise<Metadata | null> {
    const metadata = await this.prisma.metadata.findUnique({
      where: {
        id,
      },
    });

    if (!metadata) {
      return null;
    }

    return metadata ? new PrismaMetadataMapper().toDomain(metadata) : null;
  }

  async find(
    code: string,
    provider: string,
    params?: PaginationMetadataParams,
  ): Promise<Metadata[]> {
    const { filter, company } = new PaginationParams(params);

    let key = filter?.key ? filter?.key : undefined;

    if (key) {
      key = Array.isArray(key) ? key : [key];
    }
    const hasKey = key && Array.isArray(key) && key.length > 0;

    function getIfHasKey<T>(filter: T) {
      return hasKey ? filter : {};
    }

    const where = await applyFilters<CustomMetadataWhereInput>({
      appliedFiltersInput: {
        company_id: company || filter?.companyId,
        equal: hasKey ? filter?.equal : undefined,
        contains: hasKey ? filter?.contains : undefined,
        starts_with: hasKey ? filter?.startsWith : undefined,
        ends_with: hasKey ? filter?.endsWith : undefined,
        array_contains: hasKey ? filter?.arrayContains : undefined,
        code: code,
        provider: provider,
      },
      availableFilters: {
        code: async (code) => ({
          AND: [{ code: code.filter as string }],
        }),
        provider: async (provider) => ({
          AND: [{ provider: provider.filter as string }],
        }),
        company_id: async (companyId) => ({
          AND: [{ company_id: companyId.filter as string }],
        }),
        equal: async (equal) =>
          getIfHasKey({
            OR: [
              { meta: { path: [filter!.key], equals: equal.filter as string } },
            ],
          }),
        contains: async (contains) =>
          getIfHasKey({
            OR: [
              {
                meta: {
                  path: [filter!.key],
                  contains: contains.filter as string,
                },
              },
            ],
          }),
        starts_with: async (startsWith) =>
          getIfHasKey({
            OR: [
              {
                meta: {
                  path: [filter!.key],
                  startsWith: startsWith.filter as string,
                },
              },
            ],
          }),
        ends_with: async (endsWith) =>
          getIfHasKey({
            OR: [
              {
                meta: {
                  path: [filter!.key],
                  endsWith: endsWith.filter as string,
                },
              },
            ],
          }),
        array_contains: async (arrayContains) =>
          getIfHasKey({
            OR: [
              {
                meta: {
                  path: [filter!.key],
                  array_contains: arrayContains.filter as string,
                },
              },
            ],
          }),
      },
    });

    const metadata = await this.prisma.metadata.findMany({
      where,
    });

    if (!metadata) {
      return [];
    }

    const mapper = new PrismaMetadataMapper();

    return metadata.map((el) => mapper.toDomain(el));
  }

  async delete(id: string | string[]): Promise<void> {
    const parsed = Array.isArray(id) ? id : [id];
    await this.prisma.metadata.deleteMany({
      where: {
        id: {
          in: parsed,
        },
      },
    });
  }

  async save(metadata: Metadata): Promise<void> {
    const data = new PrismaMetadataMapper().toPrisma(metadata, true);

    await this.prisma.metadata.update({
      where: {
        id: metadata.id.toValue(),
      },
      data,
    });
  }
}
