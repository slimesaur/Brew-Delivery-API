import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParams } from '@/core/repositories/pagination-params';
import {
  CompanyUserMetricsRepository,
  PaginatedCompanyUserMetricsResult,
  PaginationCompanyUserMetricsParams,
} from '@/domain/application/repositories';
import { CompanyUserMetrics } from '@/domain/enterprise/entities/company-user-metrics';

export class InMemoryCompanyUserMetricsRepository
  implements CompanyUserMetricsRepository
{
  public items: CompanyUserMetrics[] = [];

  async findByUserAndCompany(
    userId: string,
    companyId: string,
  ): Promise<CompanyUserMetrics | null> {
    const metrics = this.items.find(
      (item) =>
        item.userId.toString() === userId &&
        item.companyId.toString() === companyId,
    );

    return metrics || null;
  }

  async findManyByUser(userId: string): Promise<CompanyUserMetrics[]> {
    return this.items.filter((item) => item.userId.toString() === userId);
  }

  async findManyByCompany(companyId: string): Promise<CompanyUserMetrics[]> {
    return this.items.filter((item) => item.companyId.toString() === companyId);
  }

  async findMany(
    params: PaginationCompanyUserMetricsParams,
  ): Promise<PaginatedCompanyUserMetricsResult> {
    const pagination = new PaginationParams(params);
    const { page, limit, filter, sort, company } = pagination;

    let filteredItems = [...this.items];

    // Apply filters
    if (filter?.userId) {
      filteredItems = filteredItems.filter(
        (item) => item.userId.toString() === filter.userId,
      );
    }

    if (filter?.companyId || company) {
      const companyFilter = filter?.companyId || company;
      filteredItems = filteredItems.filter(
        (item) => item.companyId.toString() === companyFilter,
      );
    }

    if (filter?.totalOrdersMin) {
      filteredItems = filteredItems.filter(
        (item) => item.totalOrders >= Number(filter.totalOrdersMin),
      );
    }

    if (filter?.totalOrdersMax) {
      filteredItems = filteredItems.filter(
        (item) => item.totalOrders <= Number(filter.totalOrdersMax),
      );
    }

    if (filter?.totalPurchasesMin) {
      filteredItems = filteredItems.filter(
        (item) => item.totalPurchases.float >= Number(filter.totalPurchasesMin),
      );
    }

    if (filter?.totalPurchasesMax) {
      filteredItems = filteredItems.filter(
        (item) => item.totalPurchases.float <= Number(filter.totalPurchasesMax),
      );
    }

    if (filter?.averageTicketMin) {
      filteredItems = filteredItems.filter(
        (item) => item.averageTicket.float >= Number(filter.averageTicketMin),
      );
    }

    if (filter?.averageTicketMax) {
      filteredItems = filteredItems.filter(
        (item) => item.averageTicket.float <= Number(filter.averageTicketMax),
      );
    }

    if (filter?.lastPurchaseDateFrom) {
      const dateFrom = new Date(filter.lastPurchaseDateFrom as string);
      filteredItems = filteredItems.filter(
        (item) => item.lastPurchaseDate && item.lastPurchaseDate >= dateFrom,
      );
    }

    if (filter?.lastPurchaseDateTo) {
      const dateTo = new Date(filter.lastPurchaseDateTo as string);
      filteredItems = filteredItems.filter(
        (item) => item.lastPurchaseDate && item.lastPurchaseDate <= dateTo,
      );
    }

    // Apply sorting
    if (sort) {
      filteredItems.sort((a, b) => {
        if (sort.totalOrders) {
          const diff = a.totalOrders - b.totalOrders;
          return sort.totalOrders === 'asc' ? diff : -diff;
        }
        if (sort.totalPurchases) {
          const diff = a.totalPurchases.float - b.totalPurchases.float;
          return sort.totalPurchases === 'asc' ? diff : -diff;
        }
        if (sort.averageTicket) {
          const diff = a.averageTicket.float - b.averageTicket.float;
          return sort.averageTicket === 'asc' ? diff : -diff;
        }
        if (sort.lastPurchaseDate) {
          const aDate = a.lastPurchaseDate?.getTime() || 0;
          const bDate = b.lastPurchaseDate?.getTime() || 0;
          const diff = aDate - bDate;
          return sort.lastPurchaseDate === 'asc' ? diff : -diff;
        }
        if (sort.createdAt) {
          const diff = a.createdAt.getTime() - b.createdAt.getTime();
          return sort.createdAt === 'asc' ? diff : -diff;
        }
        if (sort.updatedAt) {
          const aDate = a.updatedAt?.getTime() || 0;
          const bDate = b.updatedAt?.getTime() || 0;
          const diff = aDate - bDate;
          return sort.updatedAt === 'asc' ? diff : -diff;
        }
        return 0;
      });
    }

    // Apply pagination
    const startIndex = (page - 1) * limit;
    const paginatedItems = filteredItems.slice(startIndex, startIndex + limit);

    return new PaginatedResult({
      total: filteredItems.length,
      data: paginatedItems,
      limit,
      page,
    });
  }

  async create(metrics: CompanyUserMetrics): Promise<void> {
    this.items.push(metrics);
  }

  async save(metrics: CompanyUserMetrics): Promise<void> {
    const itemIndex = this.items.findIndex((item) =>
      item.id.equals(metrics.id),
    );

    if (itemIndex >= 0) {
      this.items[itemIndex] = metrics;
    }
  }

  async delete(metrics: CompanyUserMetrics): Promise<void> {
    const itemIndex = this.items.findIndex((item) =>
      item.id.equals(metrics.id),
    );

    if (itemIndex >= 0) {
      this.items.splice(itemIndex, 1);
    }
  }

  async updateUserReferences(
    oldUserId: string,
    newUserId: string,
  ): Promise<void> {
    // For each old user metric, check if new user already has one for same company
    for (const metrics of this.items.filter(
      (item) => item.userId.toString() === oldUserId,
    )) {
      const existingNewMetrics = this.items.find(
        (item) =>
          item.userId.toString() === newUserId &&
          item.companyId.toString() === metrics.companyId.toString(),
      );

      if (existingNewMetrics) {
        // Merge metrics
        const mergedTotalOrders =
          existingNewMetrics.totalOrders + metrics.totalOrders;
        const mergedTotalPurchases = new Amount(
          existingNewMetrics.totalPurchases,
        ).add(metrics.totalPurchases);
        const mergedAverageTicket = new Amount(existingNewMetrics.averageTicket)
          .add(metrics.averageTicket)
          .div(2);
        const mergedLastPurchaseDate =
          metrics.lastPurchaseDate &&
          (!existingNewMetrics.lastPurchaseDate ||
            metrics.lastPurchaseDate > existingNewMetrics.lastPurchaseDate)
            ? metrics.lastPurchaseDate
            : existingNewMetrics.lastPurchaseDate;

        existingNewMetrics.update({
          totalOrders: mergedTotalOrders,
          totalPurchases: mergedTotalPurchases,
          averageTicket: mergedAverageTicket,
          lastPurchaseDate: mergedLastPurchaseDate,
        });

        // Remove old metrics
        await this.delete(metrics);
      } else {
        // Transfer metrics to new user
        metrics.update({ userId: new UniqueEntityID(newUserId) });
      }
    }
  }
}
