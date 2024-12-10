import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Payment, PaymentProps } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Payment as PrismaPayment, Prisma } from '@prisma/client';

export class PrismaPaymentMapper {
  static toDomain(raw: PrismaPayment): Payment {
    return Payment.create(
      {
        status: raw.status,
        method: raw.method,
        orderId: new UniqueEntityID(raw.order_id),
        companyId: new UniqueEntityID(raw.company_id),
        paymentId: resolveValue(
          raw.payment_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        cardId: resolveValue(
          raw.card_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        metadata: raw.meta as PaymentProps['metadata'],
        amount: new Amount({ amount: raw.amount }),
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(payment: Payment): Prisma.PaymentUncheckedCreateInput {
    return {
      id: payment.id.toString(),
      status: payment.get('status'),
      method: payment.get('method'),
      company_id: payment.get('companyId').toString(),
      payment_id: payment.get('paymentId')?.toString(),
      order_id: payment.get('orderId')?.toString(),
      card_id: payment.get('cardId')?.toString(),
      meta: payment.get('metadata'),
      amount: payment.get('amount').integer,
      created_at: payment.get('createdAt'),
      updated_at: payment.get('updatedAt'),
    };
  }
}
