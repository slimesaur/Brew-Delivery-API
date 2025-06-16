import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  FreightsRepository,
  PaginationFreightParams,
} from '@/domain/application/repositories/freights-repository';
import { Freight } from '@/domain/enterprise/entities/freight';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaFreightMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

@Injectable()
export class PrismaFreightsRepository implements FreightsRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Freight | null> {
    const freight = await this.prisma.freight.findUnique({
      where: {
        id,
      },
      include: { company: true },
    });

    if (!freight) {
      return null;
    }

    return new PrismaFreightMapper().toDomain(freight);
  }

  async findByCompanyId(companyId?: string): Promise<Freight | null> {
    const freight = await this.prisma.freight.findFirst({
      where: {
        company_id: companyId || null,
      },
      include: { company: true },
    });

    if (!freight) {
      return null;
    }

    return new PrismaFreightMapper().toDomain(freight);
  }

  async findMany(params: PaginationFreightParams) {
    const { limit, page, filter } = new PaginationParams(params);

    const where = await applyFilters<Prisma.FreightWhereInput>({
      appliedFiltersInput: {
        id: filter?.id,
        company: {
          name: filter?.name,
          cnpj: String(filter?.cnpj).replace(/\D/g, ''),
        },
      },
      availableFilters: {
        id: async (id) => ({
          AND: [
            {
              id: id.filter as string,
            },
          ],
        }),
        company: async (company) => {
          const { cnpj, name } = company.filter as Record<string, string>;

          if (!cnpj && !name) return {};

          return {
            OR: [
              {
                company: {
                  name: name
                    ? {
                        contains: name,
                      }
                    : undefined,
                },
              },
              {
                company: {
                  cnpj: cnpj
                    ? {
                        contains: cnpj,
                      }
                    : undefined,
                },
              },
            ],
          };
        },
      },
    });

    const freights = await this.prisma.freight.findMany({
      where: where,
      skip: (page - 1) * limit,
      take: limit,
      include: { company: true },
    });

    const total = await this.prisma.freight.count({ where: where });

    const mapper = new PrismaFreightMapper();

    return new PaginatedResult({
      total,
      data: freights.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
  }

  async save(freight: Freight): Promise<void> {
    const data = new PrismaFreightMapper().toPrisma(freight, true);

    await this.prisma.freight.update({
      where: {
        id: freight.id.toString(),
      },
      data,
    });
  }

  async delete(freight: Freight): Promise<void> {
    await this.prisma.freight.delete({
      where: {
        id: freight.id.toString(),
      },
    });
  }

  async create(freight: Freight): Promise<void> {
    const data = new PrismaFreightMapper().toPrisma(freight);

    await this.prisma.freight.create({
      data,
    });
  }
}
