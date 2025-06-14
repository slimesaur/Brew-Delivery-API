import { ProductTemplate } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(productTemplate: ProductTemplate) {
    return {
      id: productTemplate.id.toString(),
      name: productTemplate.get('name'),
      sku: productTemplate.get('sku'),
      ean: productTemplate.get('ean'),
      description: productTemplate.get('description'),
      sequence: productTemplate.get('sequence'),
      attachment_id: productTemplate.get('attachmentId')?.toString(),
      attachment_url: productTemplate.get('attachmentUrl')?.toString(),
      category_id: productTemplate.get('categoryId')?.toString(),
      subcategory_id: productTemplate.get('subCategoryId')?.toString(),
      standard_price: productTemplate.get('standardPrice').float,
      metadata: productTemplate.get('metadata'),
      deleted_at: productTemplate.get('deletedAt'),
      created_at: productTemplate.get('createdAt'),
      updated_at: productTemplate.get('updatedAt'),
    };
  }
}

export const ProductTemplatePresenter = { Presenter, Model: ProductTemplate };
