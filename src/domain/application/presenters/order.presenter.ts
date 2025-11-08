import { Order } from '@/domain/enterprise/entities';

import { OrderCouponPresenter } from './order-coupon.presenter';
import { OrderEventPresenter } from './order-event.presenter';
import { OrderLinePresenter } from './order-line.presenter';
import { PaymentPresenter } from './payment.presenter';

class Presenter {
  static serialize(order: Order) {
    return {
      id: order.id.toString(),
      display_id: order.get('displayId'),
      external_id: order.get('externalId'),
      provider: order.get('provider'),
      status: order.get('status'),
      created_at: order.get('createdAt'),
      updated_at: order.get('updatedAt'),
      approved_at: order.get('approvedAt'),
      rejected_at: order.get('rejectedAt'),
      cancelled_at: order.get('cancelledAt'),
      delivered_at: order.get('deliveredAt'),
      finished_at: order.get('finishedAt'),
      rejected_reason: order.get('rejectedReason'),
      cancelled_reason: order.get('cancelledReason'),
      company_id: order.get('companyId').toString(),
      client_id: order.get('clientId')?.toString(),
      created_by: order.get('createdBy')?.toString(),
      approved_by: order.get('approvedBy')?.toString(),
      rejected_by: order.get('rejectedBy')?.toString(),
      cancelled_by: order.get('cancelledBy')?.toString(),
      latitude: order.get('latitude'),
      longitude: order.get('longitude'),
      delivery_type: order.get('deliveryType'),
      delivery_address: order.get('deliveryAddress'),
      delivery_number: order.get('deliveryNumber'),
      delivery_postal_code: order.get('deliveryPostalCode'),
      delivery_complement: order.get('deliveryComplement'),
      delivery_instructions: order.get('deliveryInstructions'),
      delivery_neighborhood: order.get('deliveryNeighborhood'),
      delivery_city: order.get('deliveryCity'),
      delivery_state: order.get('deliveryState'),
      delivery_country: order.get('deliveryCountry'),
      delivery_id: order.get('deliveryId'),
      invoice_status: order.get('invoiceStatus'),
      invoice_id: order.get('invoiceId'),
      invoice_issued_at: order.get('invoiceIssuedAt'),
      invoice_cancelled_at: order.get('invoiceCancelledAt'),
      client_name: order.get('clientName'),
      contact_phone: order.get('contactPhone'),
      recipient_name: order.get('recipientName'),
      recipient_phone: order.get('recipientPhone'),
      recipient_document: order.get('recipientDocument'),
      observation: order.get('observation'),
      app_version: order.get('appVersion'),
      localizer: order.get('localizer'),
      delivery_fee: order.get('deliveryFee').float,
      discount: order.get('discount').float,
      subtotal: order.get('subtotal').float,
      total: order.get('total').float,
      metadata: order.get('metadata'),
      events: order
        .get('events')
        .getItems()
        .map(OrderEventPresenter.Presenter.serialize),
      lines: order
        .get('lines')
        .getItems()
        .map(OrderLinePresenter.Presenter.serialize),
      coupons: order
        .get('coupons')
        .getItems()
        .map(OrderCouponPresenter.Presenter.serialize),
      payments: order
        .get('payments')
        .getItems()
        .map(PaymentPresenter.Presenter.serialize),
    };
  }
}

export const OrderPresenter = { Presenter, Model: Order };
