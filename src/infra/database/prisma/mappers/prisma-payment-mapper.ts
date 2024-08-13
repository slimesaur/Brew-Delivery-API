import { Payment as PrismaPayment, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Payment, PaymentProps } from '@/domain/enterprise/entities';
import { Amount } from '@/core/entities/amount';

export class PrismaPaymentMapper {
  static toDomain(raw: PrismaPayment): Payment {
    return Payment.create(
      {
        status: raw.status,
        method: raw.method,
        orderId: new UniqueEntityID(raw.order_id),
        companyId: new UniqueEntityID(raw.company_id),
        paymentId: raw.payment_id ? new UniqueEntityID(raw.payment_id) : null,
        cardId: raw.card_id ? new UniqueEntityID(raw.card_id) : null,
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
      status: payment.status,
      method: payment.method,
      company_id: payment.companyId.toString(),
      payment_id: payment.paymentId?.toString(),
      order_id: payment.orderId?.toString(),
      card_id: payment.cardId?.toString(),
      meta: payment.metadata,
      amount: payment.amount.integer,
      created_at: payment.createdAt,
      updated_at: payment.updatedAt,
    };
  }
}
