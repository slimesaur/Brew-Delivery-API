import { ProductProduct } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(product: ProductProduct) {
    return {
      id: product.id.toString(),
      company_id: product.get('companyId').toString(),
      product_id: product.get('productTemplateId').toString(),
      price: product.get('price').float,
      metadata: product.get('metadata'),
      active: Boolean(product.get('active')),
      deleted_at: product.get('deletedAt'),
      created_at: product.get('createdAt'),
      updated_at: product.get('updatedAt'),
    };
  }
}

export const ProductProductPresenter = { Presenter, Model: ProductProduct };
