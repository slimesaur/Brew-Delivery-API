import { CompanyUserMetricsRepository } from '@/domain/application/repositories/company-user-metrics-repository';
import { CompanyUserMetrics } from '@/domain/enterprise/entities/company-user-metrics';
import { Injectable } from '@nestjs/common';

import { PrismaCompanyUserMetricsMapper } from '../mappers/prisma-company-user-metrics.mapper';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaCompanyUserMetricsRepository
  implements CompanyUserMetricsRepository
{
  constructor(private prisma: PrismaService) {}

  async findByUserAndCompany(
    userId: string,
    companyId: string,
  ): Promise<CompanyUserMetrics | null> {
    const metrics = await this.prisma.companyUserMetrics.findUnique({
      where: {
        user_id_company_id: {
          user_id: userId,
          company_id: companyId,
        },
      },
    });

    if (!metrics) return null;

    return new PrismaCompanyUserMetricsMapper().toDomain(metrics);
  }

  async findManyByUser(userId: string): Promise<CompanyUserMetrics[]> {
    const metrics = await this.prisma.companyUserMetrics.findMany({
      where: {
        user_id: userId,
      },
    });

    const mapper = new PrismaCompanyUserMetricsMapper();

    return metrics.map((m) => mapper.toDomain(m));
  }

  async findManyByCompany(companyId: string): Promise<CompanyUserMetrics[]> {
    const metrics = await this.prisma.companyUserMetrics.findMany({
      where: {
        company_id: companyId,
      },
    });

    const mapper = new PrismaCompanyUserMetricsMapper();

    return metrics.map((m) => mapper.toDomain(m));
  }

  async create(metrics: CompanyUserMetrics): Promise<void> {
    const data = new PrismaCompanyUserMetricsMapper().toPrisma(metrics);

    await this.prisma.companyUserMetrics.create({
      data,
    });
  }

  async save(metrics: CompanyUserMetrics): Promise<void> {
    const data = new PrismaCompanyUserMetricsMapper().toPrisma(metrics);

    await this.prisma.companyUserMetrics.update({
      where: {
        id: metrics.id.toString(),
      },
      data,
    });
  }

  async delete(metrics: CompanyUserMetrics): Promise<void> {
    await this.prisma.companyUserMetrics.delete({
      where: {
        id: metrics.id.toString(),
      },
    });
  }
}
