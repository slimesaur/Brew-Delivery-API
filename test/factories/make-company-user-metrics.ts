import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  CompanyUserMetrics,
  CompanyUserMetricsProps,
} from '@/domain/enterprise/entities/company-user-metrics';
import { faker } from '@faker-js/faker';

export function makeCompanyUserMetrics(
  override: Partial<CompanyUserMetricsProps> = {},
  id?: UniqueEntityID,
) {
  const companyUserMetrics = CompanyUserMetrics.create(
    {
      userId: new UniqueEntityID(),
      companyId: new UniqueEntityID(),
      totalOrders: faker.number.int({ min: 0, max: 100 }),
      totalPurchases: new Amount({
        amount: faker.number.int({ min: 0, max: 50000 }),
      }),
      averageTicket: new Amount({
        amount: faker.number.int({ min: 0, max: 10000 }),
      }),
      lastPurchaseDate: faker.date.recent(),
      createdAt: new Date(),
      ...override,
    },
    id,
  );

  return companyUserMetrics;
}
