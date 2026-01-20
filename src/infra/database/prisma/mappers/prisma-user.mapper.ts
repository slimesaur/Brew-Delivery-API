import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { User, UserProps } from '@/domain/enterprise/entities/user';
import { resolveValue } from '@/utils/resolve-value';
import {
  User as PrismaUser,
  Prisma,
  CompanyUserMetrics as PrismaCompanyUserMetrics,
} from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';
import { PrismaCompanyUserMetricsMapper } from './prisma-company-user-metrics.mapper';

export class PrismaUserMapper extends Mapper<
  User,
  PrismaUser,
  Prisma.UserUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'email', prismaKey: 'email' },
    { domainKey: 'password', prismaKey: 'password' },
    { domainKey: 'document', prismaKey: 'document' },
    { domainKey: 'phone', prismaKey: 'phone' },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'isAdmin', prismaKey: 'is_admin' },
    { domainKey: 'isEmployee', prismaKey: 'is_employee' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    {
      domainKey: 'updatedAt',
      prismaKey: 'updated_at',
      defaultPrisma: undefined,
    },
    { domainKey: 'isBlocked', prismaKey: 'is_blocked' },
    { domainKey: 'lastPurchaseDate', prismaKey: 'last_purchase_date' },
    {
      domainKey: 'totalPurchases',
      prismaKey: 'total_purchases',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'totalOrders', prismaKey: 'total_orders' },
    {
      domainKey: 'averageTicket',
      prismaKey: 'average_ticket',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'defaultAddressId',
      prismaKey: 'default_address_id',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
  ];

  toDomain(raw: PrismaUser & { metrics?: PrismaCompanyUserMetrics[] }): User {
    const props = {} as UserProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    if (raw.metrics && raw.metrics.length > 0) {
      const companyMetricsMapper = new PrismaCompanyUserMetricsMapper();
      props.companyMetrics = companyMetricsMapper.toDomain(raw.metrics[0]);
    }

    return User.create(props, new UniqueEntityID(raw.id));
  }
}
