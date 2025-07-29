import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  CompanyUserMetrics,
  CompanyUserMetricsProps,
} from '@/domain/enterprise/entities/company-user-metrics';
import { resolveValue } from '@/utils/resolve-value';
import {
  CompanyUserMetrics as PrismaCompanyUserMetrics,
  Prisma,
} from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaCompanyUserMetricsMapper extends Mapper<
  CompanyUserMetrics,
  PrismaCompanyUserMetrics,
  Prisma.CompanyUserMetricsUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'userId',
      prismaKey: 'user_id',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'totalOrders', prismaKey: 'total_orders' },
    {
      domainKey: 'totalPurchases',
      prismaKey: 'total_purchases',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'averageTicket',
      prismaKey: 'average_ticket',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'lastPurchaseDate', prismaKey: 'last_purchase_date' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    {
      domainKey: 'updatedAt',
      prismaKey: 'updated_at',
    },
  ];

  toDomain(raw: PrismaCompanyUserMetrics): CompanyUserMetrics {
    const props = {} as CompanyUserMetricsProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return CompanyUserMetrics.create(props, new UniqueEntityID(raw.id));
  }
}
