import { ProductTemplate } from '@/domain/enterprise/entities';

export class Presenter {
  static toHTTP(producttemplate: ProductTemplate) {
    return {
      id: producttemplate.id.toString(),
      name: producttemplate.get('name'),
      sku: producttemplate.get('sku'),
      description: producttemplate.get('description'),
      sequence: producttemplate.get('sequence'),
      attachment_id: producttemplate.get('attachmentId')?.toString(),
      category_id: producttemplate.get('categoryId')?.toString(),
      subcategory_id: producttemplate.get('subCategoryId')?.toString(),
      standard_price: producttemplate.get('standardPrice').integer,
      meta: producttemplate.get('metadata'),
      deleted_at: producttemplate.get('deletedAt'),
      created_at: producttemplate.get('createdAt'),
      updated_at: producttemplate.get('updatedAt'),
    };
  }
}

export { ProductTemplate as Model };
