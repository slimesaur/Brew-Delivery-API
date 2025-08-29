import { PaginatedResult } from '@/core/repositories/paginated-result';
import { PaginationParamsOptions } from '@/core/repositories/pagination-params';

import { CompanyUserMetrics } from '../../enterprise/entities/company-user-metrics';

export enum CompanyUserMetricsFilters {
  user_id = 'userId',
  company_id = 'companyId',
  total_orders_min = 'totalOrdersMin',
  total_orders_max = 'totalOrdersMax',
  total_purchases_min = 'totalPurchasesMin',
  total_purchases_max = 'totalPurchasesMax',
  average_ticket_min = 'averageTicketMin',
  average_ticket_max = 'averageTicketMax',
  last_purchase_date_from = 'lastPurchaseDateFrom',
  last_purchase_date_to = 'lastPurchaseDateTo',
  user_name = 'userName',
  user_phone = 'userPhone',
  user_email = 'userEmail',
  user_document = 'userDocument',
}

export enum CompanyUserMetricsSort {
  total_orders = 'totalOrders',
  total_purchases = 'totalPurchases',
  average_ticket = 'averageTicket',
  last_purchase_date = 'lastPurchaseDate',
  user_name = 'userName',
  user_phone = 'userPhone',
  user_email = 'userEmail',
}

export type PaginationCompanyUserMetricsParams = PaginationParamsOptions<
  CompanyUserMetricsFilters,
  CompanyUserMetricsSort
>;

export type PaginatedCompanyUserMetricsResult =
  PaginatedResult<CompanyUserMetrics>;

export abstract class CompanyUserMetricsRepository {
  abstract findByUserAndCompany(
    userId: string,
    companyId: string,
  ): Promise<CompanyUserMetrics | null>;

  abstract findManyByUser(userId: string): Promise<CompanyUserMetrics[]>;

  abstract findManyByCompany(companyId: string): Promise<CompanyUserMetrics[]>;

  abstract findMany(
    params: PaginationCompanyUserMetricsParams,
  ): Promise<PaginatedCompanyUserMetricsResult>;

  abstract create(metrics: CompanyUserMetrics): Promise<void>;

  abstract save(metrics: CompanyUserMetrics): Promise<void>;

  abstract delete(metrics: CompanyUserMetrics): Promise<void>;
}
