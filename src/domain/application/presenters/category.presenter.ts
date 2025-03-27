import { Category } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(category: Category) {
    return {
      id: category.id.toString(),
      name: category.get('name'),
      sequence: category.get('sequence'),
      description: category.get('description'),
      parent_id: category.get('parentId')?.toString(),
      image_id: category.get('imageId')?.toString(),
      selected_image_id: category.get('selectedImageId')?.toString(),
      created_at: category.get('createdAt'),
      updated_at: category.get('updatedAt'),
      deleted_at: category.get('deletedAt'),
    };
  }
}

export const CategoryPresenter = { Presenter, Model: Category };
