import { CategoryDetails } from '@/domain/enterprise/entities';

export class Presenter {
  static toHTTP(category: CategoryDetails) {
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

export { CategoryDetails as Model };
