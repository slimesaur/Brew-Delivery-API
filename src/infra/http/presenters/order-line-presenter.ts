import { OrderLine } from '@/domain/enterprise/entities';

export class Presenter {
  static toHTTP(orderline: OrderLine) {
    return {
      id: orderline.id.toString(),
      company_id: orderline.get('companyId')?.toString(),
      order_id: orderline.get('orderId')?.toString(),
      product_id: orderline.get('productId')?.toString(),
      coupon_id: orderline.get('couponId')?.toString(),
      sku: orderline.get('sku'),
      name: orderline.get('name'),
      quantity: orderline.get('quantity'),
      unit_price: orderline.get('unitPrice').float,
      subtotal: orderline.get('subtotal').float,
      fixed_discount: orderline.get('fixedDiscount').float,
      percentage_discount: orderline.get('percentageDiscount'),
      discount: orderline.get('discount').float,
      total: orderline.get('total').float,
      created_at: orderline.get('createdAt'),
    };
  }
}

export { OrderLine as Model };
