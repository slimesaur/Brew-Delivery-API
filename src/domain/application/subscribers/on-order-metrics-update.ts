import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { DomainEvents } from '@/core/events/domain-events';
import { EventHandler } from '@/core/events/event-handler';
import { CompanyUserMetrics } from '@/domain/enterprise/entities';
import { OrderCreatedEvent } from '@/domain/enterprise/events';
import { Injectable } from '@nestjs/common';

import { CompanyUserMetricsRepository } from '../repositories/company-user-metrics-repository';
import { UsersRepository } from '../repositories/users-repository';

@Injectable()
export class OnOrderMetricsUpdate implements EventHandler {
  constructor(
    private companyUserMetricsRepository: CompanyUserMetricsRepository,
    private usersRepository: UsersRepository,
  ) {
    this.setupSubscriptions();
  }

  setupSubscriptions(): void {
    DomainEvents.register(
      this.updateMetrics.bind(this),
      OrderCreatedEvent.name,
    );
  }

  private async updateMetrics({ order }: OrderCreatedEvent) {
    try {
      if (!order.get('clientId')) return;

      const userId = order.get('clientId')!.toString();
      const companyId = order.get('companyId').toString();
      const orderValue = new Amount(order.get('total'));
      const orderDate = order.get('createdAt');

      await this.updateCompanyMetrics(userId, companyId, orderValue, orderDate);

      await this.updateUserGlobalMetrics(userId);
    } catch {
      // console.error(err);
    }
  }

  private async updateCompanyMetrics(
    userId: string,
    companyId: string,
    orderValue: Amount,
    orderDate: Date,
  ) {
    let metrics = await this.companyUserMetricsRepository.findByUserAndCompany(
      userId,
      companyId,
    );

    if (!metrics) {
      metrics = CompanyUserMetrics.create({
        userId: new UniqueEntityID(userId),
        companyId: new UniqueEntityID(companyId),
      });

      metrics.updateMetrics(orderValue, orderDate);
      await this.companyUserMetricsRepository.create(metrics);
    } else {
      metrics.updateMetrics(orderValue, orderDate);
      await this.companyUserMetricsRepository.save(metrics);
    }
  }

  private async updateUserGlobalMetrics(userId: string) {
    const user = await this.usersRepository.findById(userId);
    if (!user) return;

    const allMetrics =
      await this.companyUserMetricsRepository.findManyByUser(userId);

    const totalOrders = allMetrics.reduce(
      (sum, metric) => sum + metric.totalOrders,
      0,
    );

    const totalPurchases = allMetrics.reduce(
      (sum, metric) => sum.add(metric.totalPurchases),
      new Amount(),
    );

    const lastPurchaseDate =
      allMetrics
        .filter((metric) => metric.lastPurchaseDate)
        .sort(
          (a, b) =>
            (b.lastPurchaseDate?.getTime() || 0) -
            (a.lastPurchaseDate?.getTime() || 0),
        )[0]?.lastPurchaseDate || new Date();

    user.updateGlobalMetrics(totalPurchases, totalOrders, lastPurchaseDate);

    await this.usersRepository.save(user);
  }
}
