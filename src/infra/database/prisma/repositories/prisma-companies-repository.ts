import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CompaniesRepository,
  FindManyNearbyParams,
  PaginationCompanyParams,
} from '@/domain/application/repositories/companies-repository';
import { Company } from '@/domain/enterprise/entities/company';
import { Injectable } from '@nestjs/common';
import { Prisma, Company as PrismaCompany } from '@prisma/client';

import { PrismaCompanyMapper } from '../mappers';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

@Injectable()
export class PrismaCompaniesRepository implements CompaniesRepository {
  constructor(private prisma: PrismaService) {}

  async findById(id: string): Promise<Company | null> {
    const company = await this.prisma.company.findUnique({ where: { id } });

    if (!company) {
      return null;
    }

    return PrismaCompanyMapper.toDomain(company);
  }

  async findByCnpj(cnpj: string): Promise<Company | null> {
    const company = await this.prisma.company.findUnique({ where: { cnpj } });

    if (!company) {
      return null;
    }

    return PrismaCompanyMapper.toDomain(company);
  }

  async findByFoodyToken(token: string): Promise<Company | null> {
    const company = await this.prisma.company.findFirst({
      where: { foody_token: token },
    });

    if (!company) {
      return null;
    }

    return PrismaCompanyMapper.toDomain(company);
  }

  async findByIfoodId(id: string): Promise<Company | null> {
    const company = await this.prisma.company.findFirst({
      where: { ifood_id: id },
    });

    if (!company) {
      return null;
    }

    return PrismaCompanyMapper.toDomain(company);
  }

  async findManyNearby(params: FindManyNearbyParams): Promise<Company[]> {
    const radius = params.radius || 10;

    const companies = await this.prisma.$queryRaw<PrismaCompany[]>`
      SELECT * from companies
      WHERE deleted_at is NULL and is_open is True and ( 6371 * acos( cos( radians(${params.latitude}) ) * cos( radians( latitude ) ) * cos( radians( longitude ) - radians(${params.longitude}) ) + sin( radians(${params.latitude}) ) * sin( radians( latitude ) ) ) ) <= ${radius}
    `;

    return companies.map(PrismaCompanyMapper.toDomain);
  }

  async findMany(params: PaginationCompanyParams) {
    const { page, limit, filter } = new PaginationParams(params);

    const where = await applyFilters<Prisma.CompanyWhereInput>({
      appliedFiltersInput: {
        name: filter?.name,
        cnpj: filter?.cnpj
          ? String(filter?.cnpj).replace(/\D/g, '')
          : undefined,
        id: filter?.id,
        deleted_at: filter?.desactive ? new Date() : null,
      },
      availableFilters: {
        id: async (id) => ({
          AND: [
            {
              id: id.filter as string,
            },
          ],
        }),
        deleted_at: async (active) => ({
          AND: [
            {
              deleted_at:
                active === null
                  ? {
                      not: null,
                    }
                  : null,
            },
          ],
        }),
        cnpj: async (cnpj) => ({
          OR: [
            {
              cnpj: {
                contains: cnpj.filter as string,
              },
            },
          ],
        }),
        name: async (name) => ({
          OR: [
            {
              name: {
                contains: name.filter as string,
              },
            },
          ],
        }),
      },
    });

    const companies = await this.prisma.company.findMany({
      where: where,
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await this.prisma.company.count({ where: where });

    return new PaginatedResult({
      total,
      data: companies.map(PrismaCompanyMapper.toDomain),
      limit: limit,
      page: page,
    });
  }

  async create(company: Company): Promise<void> {
    const data = PrismaCompanyMapper.toPrisma(company);

    await this.prisma.company.create({
      data,
    });
  }

  async save(company: Company): Promise<void> {
    const data = PrismaCompanyMapper.toPrisma(company);

    await this.prisma.company.update({
      where: {
        id: company.id.toString(),
      },
      data,
    });
  }
}
