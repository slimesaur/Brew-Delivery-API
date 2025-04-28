import { OrderLine } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(orderLine: OrderLine) {
    return {
      id: orderLine.id.toString(),
      external_id: orderLine.get('externalId'),
      company_id: orderLine.get('companyId')?.toString(),
      order_id: orderLine.get('orderId')?.toString(),
      product_id: orderLine.get('productId')?.toString(),
      coupon_id: orderLine.get('couponId')?.toString(),
      sku: orderLine.get('sku'),
      ean: orderLine.get('ean'),
      name: orderLine.get('name'),
      quantity: orderLine.get('quantity'),
      unit_price: orderLine.get('unitPrice').float,
      subtotal: orderLine.get('subtotal').float,
      fixed_discount: orderLine.get('fixedDiscount').float,
      percentage_discount: orderLine.get('percentageDiscount'),
      discount: orderLine.get('discount').float,
      total: orderLine.get('total').float,
      created_at: orderLine.get('createdAt'),
      metadata: orderLine.get('metadata'),
    };
  }
}

export const OrderLinePresenter = { Presenter, Model: OrderLine };
