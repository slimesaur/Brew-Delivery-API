import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Category, CategoryProps } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Category as PrismaCategory, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaCategoryMapper extends Mapper<
  Category,
  PrismaCategory,
  Prisma.CategoryUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'sequence', prismaKey: 'sequence' },
    { domainKey: 'description', prismaKey: 'description' },
    {
      domainKey: 'imageId',
      prismaKey: 'image_id',
      defaultDomain: null,
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'selectedImageId',
      prismaKey: 'selected_image_id',
      defaultDomain: null,
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'parentId',
      prismaKey: 'parent_id',
      defaultDomain: null,
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
  ];

  toDomain(raw: PrismaCategory): Category {
    const props = {} as CategoryProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return Category.create(props, new UniqueEntityID(raw.id));
  }
}
