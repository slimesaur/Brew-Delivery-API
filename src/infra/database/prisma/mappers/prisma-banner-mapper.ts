import { Banner as PrismaBanner, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Banner } from '@/domain/enterprise/entities';

export class PrismaBannerMapper {
  static toDomain(raw: PrismaBanner): Banner {
    return Banner.create(
      {
        name: raw.name,
        attachmentId: raw.attachment_id
          ? new UniqueEntityID(raw.attachment_id)
          : null,
        sequence: raw.sequence,
        categoryId: raw.category_id
          ? new UniqueEntityID(raw.category_id)
          : null,
        subCategoryId: raw.subcategory_id
          ? new UniqueEntityID(raw.subcategory_id)
          : null,
        createdAt: raw.created_at,
        deletedAt: raw.deleted_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(banner: Banner): Prisma.BannerUncheckedCreateInput {
    return {
      id: banner.id.toString(),
      name: banner.get('name'),
      created_at: banner.get('createdAt'),
      sequence: banner.get('sequence'),
      attachment_id: banner.get('attachmentId')?.toString(),
      category_id: banner.get('categoryId')?.toString(),
      subcategory_id: banner.get('subCategoryId')?.toString(),
      deleted_at: banner.get('deletedAt'),
    };
  }
}
