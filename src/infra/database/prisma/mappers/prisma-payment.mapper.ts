import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Payment, PaymentProps } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Payment as PrismaPayment, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaPaymentMapper extends Mapper<
  Payment,
  PrismaPayment,
  Prisma.PaymentUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'status', prismaKey: 'status' },
    { domainKey: 'method', prismaKey: 'method' },
    {
      domainKey: 'orderId',
      prismaKey: 'order_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'paymentId',
      prismaKey: 'payment_id',
      defaultDomain: undefined,
    },
    {
      domainKey: 'cardId',
      prismaKey: 'card_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'metadata', prismaKey: 'meta' },
    {
      domainKey: 'amount',
      prismaKey: 'amount',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
  ];

  toDomain(raw: PrismaPayment): Payment {
    const props = {} as PaymentProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Payment.create(props, new UniqueEntityID(raw.id));
  }
}
