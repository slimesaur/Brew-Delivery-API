import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CompanyUserMetricsRepository,
  PaginatedCompanyUserMetricsResult,
  PaginationCompanyUserMetricsParams,
} from '@/domain/application/repositories/company-user-metrics-repository';
import { CompanyUserMetrics } from '@/domain/enterprise/entities/company-user-metrics';
import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import { PrismaCompanyUserMetricsMapper } from '../mappers/prisma-company-user-metrics.mapper';
import { PrismaService } from '../prisma.service';
import { applyFilters } from '../utils/apply-filters';

interface CompanyUserMetricsWhereInput
  extends Prisma.CompanyUserMetricsWhereInput {
  total_orders_min?: any;
  total_orders_max?: any;
  total_purchases_min?: any;
  total_purchases_max?: any;
  average_ticket_min?: any;
  average_ticket_max?: any;
  last_purchase_date_from?: any;
  last_purchase_date_to?: any;
  user_name?: any;
  user_phone?: any;
  user_email?: any;
  user_document?: any;
}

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

  async findMany(
    params: PaginationCompanyUserMetricsParams,
  ): Promise<PaginatedCompanyUserMetricsResult> {
    const pagination = new PaginationParams(params);

    const { page, limit, filter, sort, company } = pagination;

    let userId = filter?.userId;

    if (filter?.userId) {
      userId = filter.userId as string | Array<string>;
      if (!Array.isArray(userId)) {
        userId = String(filter.userId).split(',');
      }
    }

    const where = await applyFilters<CompanyUserMetricsWhereInput>({
      appliedFiltersInput: {
        user_id: userId,
        company_id: company || filter?.companyId,
        total_orders_min: filter?.totalOrdersMin,
        total_orders_max: filter?.totalOrdersMax,
        total_purchases_min: filter?.totalPurchasesMin,
        total_purchases_max: filter?.totalPurchasesMax,
        average_ticket_min: filter?.averageTicketMin,
        average_ticket_max: filter?.averageTicketMax,
        last_purchase_date_from: filter?.lastPurchaseDateFrom,
        last_purchase_date_to: filter?.lastPurchaseDateTo,
        user_name: filter?.userName,
        user_phone: filter?.userPhone,
        user_email: filter?.userEmail,
        user_document: filter?.userDocument,
      },
      availableFilters: {
        user_id: async (user_id) => ({
          AND: [{ user_id: { in: user_id.filter } }],
        }),
        company_id: async (company_id) => ({
          AND: [{ company_id: company_id.filter as string }],
        }),
        total_orders_min: async (total_orders_min) => ({
          AND: [{ total_orders: { gte: Number(total_orders_min.filter) } }],
        }),
        total_orders_max: async (total_orders_max) => ({
          AND: [{ total_orders: { lte: Number(total_orders_max.filter) } }],
        }),
        total_purchases_min: async (total_purchases_min) => ({
          AND: [
            { total_purchases: { gte: Number(total_purchases_min.filter) } },
          ],
        }),
        total_purchases_max: async (total_purchases_max) => ({
          AND: [
            { total_purchases: { lte: Number(total_purchases_max.filter) } },
          ],
        }),
        average_ticket_min: async (average_ticket_min) => ({
          AND: [{ average_ticket: { gte: Number(average_ticket_min.filter) } }],
        }),
        average_ticket_max: async (average_ticket_max) => ({
          AND: [{ average_ticket: { lte: Number(average_ticket_max.filter) } }],
        }),
        last_purchase_date_from: async (last_purchase_date_from) => ({
          AND: [
            {
              last_purchase_date: {
                gte: new Date(last_purchase_date_from.filter as string),
              },
            },
          ],
        }),
        last_purchase_date_to: async (last_purchase_date_to) => ({
          AND: [
            {
              last_purchase_date: {
                gte: new Date(last_purchase_date_to.filter as string),
              },
            },
          ],
        }),
        user_name: async (user_name) => ({
          OR: [
            {
              user: {
                name: { contains: user_name.filter as string },
              },
            },
          ],
        }),
        user_phone: async (user_phone) => ({
          OR: [
            {
              user: {
                phone: { contains: user_phone.filter as string },
              },
            },
          ],
        }),
        user_email: async (user_email) => ({
          OR: [
            {
              user: {
                email: { contains: user_email.filter as string },
              },
            },
          ],
        }),
        user_document: async (user_document) => ({
          OR: [
            {
              user: {
                document: { contains: user_document.filter as string },
              },
            },
          ],
        }),
      },
    });

    const metrics = await this.prisma.companyUserMetrics.findMany({
      where,
      skip: (page - 1) * limit,
      orderBy: {
        total_orders: sort?.totalOrders,
        total_purchases: sort?.totalPurchases,
        average_ticket: sort?.averageTicket,
        last_purchase_date: sort?.lastPurchaseDate,
        user:
          sort?.userEmail || sort?.userName || sort?.userPhone
            ? {
                name: sort?.userName,
                email: sort?.userEmail,
                phone: sort?.userPhone,
              }
            : undefined,
      },
      take: limit,
      include: {
        user: true,
      },
    });

    const total = await this.prisma.companyUserMetrics.count({
      where,
    });

    const mapper = new PrismaCompanyUserMetricsMapper();

    return new PaginatedResult({
      total,
      data: metrics.map((el) => mapper.toDomain(el)),
      limit: limit,
      page: page,
    });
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
