import { Payment } from '@/domain/enterprise/entities';

export class Presenter {
  static serialize(payment: Payment) {
    return {
      id: payment.id.toString(),
      status: payment.get('status'),
      method: payment.get('method'),
      company_id: payment.get('companyId').toString(),
      payment_id: payment.get('paymentId')?.toString(),
      order_id: payment.get('orderId')?.toString(),
      card_id: payment.get('cardId')?.toString(),
      meta: payment.get('metadata'),
      amount: payment.get('amount').float,
      created_at: payment.get('createdAt'),
      updated_at: payment.get('updatedAt'),
    };
  }
}

export { Payment as Model };
