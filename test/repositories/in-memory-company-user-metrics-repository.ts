import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { CompanyUserMetricsRepository } from '@/domain/application/repositories';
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
