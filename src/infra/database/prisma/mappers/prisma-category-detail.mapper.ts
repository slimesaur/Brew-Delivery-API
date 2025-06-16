import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  CategoryDetails,
  CategoryDetailsProps,
} from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Attachment, Category } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';
import { PrismaAttachmentMapper } from './prisma-attachment.mapper';

interface RawCategoryDetails extends Category {
  image: Attachment | null;
  selected_image: Attachment | null;
}

export class PrismaCategoryDetailMapper extends Mapper<
  CategoryDetails,
  RawCategoryDetails,
  never // Não tem um PrismaUpdate direto, mas pode ajustar se quiser
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'categoryId',
      prismaKey: 'id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'parentId',
      prismaKey: 'parent_id',
      defaultDomain: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'sequence', prismaKey: 'sequence' },
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'description', prismaKey: 'description' },
    {
      domainKey: 'createdAt',
      prismaKey: 'created_at',
    },
    {
      domainKey: 'updatedAt',
      prismaKey: 'updated_at',
    },
    {
      domainKey: 'deletedAt',
      prismaKey: 'deleted_at',
    },
  ];

  toDomain(raw: RawCategoryDetails): CategoryDetails {
    const props = {} as CategoryDetailsProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    const attachmentMapper = new PrismaAttachmentMapper();

    const image = raw.image ? attachmentMapper.toDomain(raw.image) : null;
    const selectedImage = raw.selected_image
      ? attachmentMapper.toDomain(raw.selected_image)
      : null;

    props.imageId = image?.id;
    props.imageUrl = image?.get('url');
    props.selectedImageId = selectedImage?.id;
    props.selectedImageUrl = selectedImage?.get('url');

    return CategoryDetails.create(props);
  }
}
