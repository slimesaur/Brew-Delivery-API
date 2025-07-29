import { CompanyUserMetrics } from '../../enterprise/entities/company-user-metrics';

export abstract class CompanyUserMetricsRepository {
  abstract findByUserAndCompany(
    userId: string,
    companyId: string,
  ): Promise<CompanyUserMetrics | null>;

  abstract findManyByUser(userId: string): Promise<CompanyUserMetrics[]>;

  abstract findManyByCompany(companyId: string): Promise<CompanyUserMetrics[]>;

  abstract create(metrics: CompanyUserMetrics): Promise<void>;

  abstract save(metrics: CompanyUserMetrics): Promise<void>;

  abstract delete(metrics: CompanyUserMetrics): Promise<void>;
}
