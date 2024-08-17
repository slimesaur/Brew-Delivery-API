import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';
import {
  CompaniesRepository,
  FindManyNearbyParams,
  PaginationCompanyParams,
} from '@/domain/application/repositories/companies-repository';
import { Company } from '@/domain/enterprise/entities/company';
import { PrismaCompanyMapper } from '../mappers/prisma-company-mapper';
import { PaginatedResult } from '@/core/repositories/paginated-result';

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
  async findManyNearby(params: FindManyNearbyParams): Promise<Company[]> {
    const radius = params.radius || 0.1;

    const companies = await this.prisma.company.findMany({
      where: {
        AND: [
          {
            latitude: {
              gte: params.latitude - radius,
              lte: params.latitude + radius,
            },
          },
          {
            longitude: {
              gte: params.longitude - radius,
              lte: params.longitude + radius,
            },
          },
        ],
      },
    });

    return companies.map(PrismaCompanyMapper.toDomain);
  }
  async findMany(params: PaginationCompanyParams) {
    const { page, limit } = params;

    const companies = await this.prisma.company.findMany({
      skip: (page - 1) * limit,
      take: limit,
    });

    const total = await this.prisma.company.count();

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
