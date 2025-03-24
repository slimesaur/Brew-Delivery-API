import { ProductTemplate } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(producttemplate: ProductTemplate) {
    return {
      id: producttemplate.id.toString(),
      name: producttemplate.get('name'),
      sku: producttemplate.get('sku'),
      ean: producttemplate.get('ean'),
      description: producttemplate.get('description'),
      sequence: producttemplate.get('sequence'),
      attachment_id: producttemplate.get('attachmentId')?.toString(),
      attachment_url: producttemplate.get('attachmentUrl')?.toString(),
      category_id: producttemplate.get('categoryId')?.toString(),
      subcategory_id: producttemplate.get('subCategoryId')?.toString(),
      standard_price: producttemplate.get('standardPrice').float,
      metadata: producttemplate.get('metadata'),
      deleted_at: producttemplate.get('deletedAt'),
      created_at: producttemplate.get('createdAt'),
      updated_at: producttemplate.get('updatedAt'),
    };
  }
}

export const ProductTemplatePresenter = { Presenter, Model: ProductTemplate };
