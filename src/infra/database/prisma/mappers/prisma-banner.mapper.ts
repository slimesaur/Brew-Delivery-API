import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Banner } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Banner as PrismaBanner, Prisma } from '@prisma/client';

export class PrismaBannerMapper {
  static toDomain(raw: PrismaBanner): Banner {
    return Banner.create(
      {
        name: raw.name,
        attachmentId: resolveValue(
          raw.attachment_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        sequence: raw.sequence,
        categoryId: resolveValue(
          raw.category_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        subCategoryId: resolveValue(
          raw.subcategory_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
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
      attachment_id: banner.get('attachmentId')?.toString() || null,
      category_id: banner.get('categoryId')?.toString() || null,
      subcategory_id: banner.get('subCategoryId')?.toString() || null,
      deleted_at: banner.get('deletedAt'),
    };
  }
}
