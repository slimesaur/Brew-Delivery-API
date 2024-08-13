import { Category as PrismaCategory, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Category } from '@/domain/enterprise/entities';

export class PrismaCategoryMapper {
  static toDomain(raw: PrismaCategory): Category {
    return Category.create(
      {
        name: raw.name,
        sequence: raw.sequence,
        description: raw.description,
        attachmentId: raw.attachment_id
          ? new UniqueEntityID(raw.attachment_id)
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
      name: category.name,
      sequence: category.sequence,
      description: category.description,
      parent_id: category.parentId?.toString(),
      attachment_id: category.attachmentId?.toString(),
      created_at: category.createdAt,
      updated_at: category.updatedAt,
      deleted_at: category.deletedAt,
    };
  }
}
