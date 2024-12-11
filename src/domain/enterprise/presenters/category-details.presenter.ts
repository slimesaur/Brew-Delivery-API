import { CategoryDetails } from '@/domain/enterprise/entities';

class Presenter {
  static serialize(category: CategoryDetails) {
    return {
      id: category.get('categoryId').toString(),
      name: category.get('name'),
      sequence: category.get('sequence'),
      description: category.get('description'),
      parent_id: category.get('parentId')?.toString(),
      image_id: category.get('imageId')?.toString(),
      image_path: category.get('imageUrl')?.toString(),
      selected_image_id: category.get('selectedImageId')?.toString(),
      selected_image_path: category.get('selectedImageUrl')?.toString(),
      created_at: category.get('createdAt'),
      updated_at: category.get('updatedAt'),
      deleted_at: category.get('deletedAt'),
    };
  }
}

export const CategoryDetailsPresenter = { Presenter, Model: CategoryDetails };
