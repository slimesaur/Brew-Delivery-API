import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { CategoryDetails } from '@/domain/enterprise/entities';
import { Category as PrismaCategory } from '@prisma/client';

export class PrismaCategoryDetailMapper {
  static toDomain(raw: PrismaCategory): CategoryDetails {
    return CategoryDetails.create({
      categoryId: new UniqueEntityID(raw.id),
      parentId: raw.parent_id ? new UniqueEntityID(raw.parent_id) : null,
      sequence: raw.sequence,
      name: raw.name,
      // imageId: raw.image_id ? new UniqueEntityID(raw.image_id) : null,
      // imageUrl: raw.image_url,
      // selectedImageId: raw.selected_image_id
      // selectedImageUrl: raw.selected_image_url,
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
      deletedAt: raw.deleted_at,
    });
  }
}
