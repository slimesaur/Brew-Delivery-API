import { ProductDetails } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(product: ProductDetails) {
    return {
      id: product.get('id')?.toString(),
      company_id: product.get('companyId')?.toString(),
      product_template_id: product.get('productTemplateId')?.toString(),
      price: product.get('price')?.float,
      active: product.get('active'),
      name: product.get('name'),
      sku: product.get('sku'),
      description: product.get('description'),
      sequence: product.get('sequence'),
      attachment_id: product.get('attachmentId')?.toString(),
      attachment_url: product.get('attachmentUrl'),
      category_id: product.get('categoryId')?.toString(),
      standard_price: product.get('standardPrice')?.float,
      metadata: product.get('metadata'),
      createdAt: product.get('createdAt'),
      updatedAt: product.get('updatedAt'),
      deletedAt: product.get('deletedAt'),
    };
  }
}

export const ProductDetailsPresenter = { Presenter, Model: ProductDetails };
