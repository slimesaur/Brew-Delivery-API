import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { CategoryDetails } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Attachment, Category } from '@prisma/client';

import { PrismaAttachmentMapper } from './prisma-attachment.mapper';

interface RawCategoryDetails extends Category {
  image: Attachment | null;
  selected_image: Attachment | null;
}

export class PrismaCategoryDetailMapper {
  static toDomain(raw: RawCategoryDetails): CategoryDetails {
    const image = raw.image ? PrismaAttachmentMapper.toDomain(raw.image) : null;
    const selectedImage = raw.selected_image
      ? PrismaAttachmentMapper.toDomain(raw.selected_image)
      : null;

    return CategoryDetails.create({
      categoryId: new UniqueEntityID(raw.id),
      parentId: resolveValue(
        raw.parent_id,
        null,
        (value) => new UniqueEntityID(value),
      ),
      sequence: raw.sequence,
      name: raw.name,
      description: raw.description,
      imageId: image?.id,
      imageUrl: image?.get('url'),
      selectedImageId: selectedImage?.id,
      selectedImageUrl: selectedImage?.get('url'),
      createdAt: raw.created_at,
      updatedAt: raw.updated_at,
      deletedAt: raw.deleted_at,
    });
  }
}
