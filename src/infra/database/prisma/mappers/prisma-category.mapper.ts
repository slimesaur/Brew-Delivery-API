import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Category } from '@/domain/enterprise/entities';
import { Category as PrismaCategory, Prisma } from '@prisma/client';

export class PrismaCategoryMapper {
  static toDomain(raw: PrismaCategory): Category {
    return Category.create(
      {
        name: raw.name,
        sequence: raw.sequence,
        description: raw.description,
        imageId: raw.image_id ? new UniqueEntityID(raw.image_id) : null,
        selectedImageId: raw.selected_image_id
          ? new UniqueEntityID(raw.selected_image_id)
          : null,
        parentId: raw.parent_id ? new UniqueEntityID(raw.parent_id) : null,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
        deletedAt: raw.deleted_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(category: Category): Prisma.CategoryUncheckedCreateInput {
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
