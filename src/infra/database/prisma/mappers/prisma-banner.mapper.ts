import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Banner, BannerProps } from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import {
  Banner as PrismaBanner,
  Prisma,
  Attachment as PrismaAttachment,
} from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

type PrismaBannerWithAttachment = PrismaBanner & {
  attachment?: PrismaAttachment | null;
};

export class PrismaBannerMapper extends Mapper<
  Banner,
  PrismaBanner,
  Prisma.BannerUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    {
      domainKey: 'attachmentId',
      prismaKey: 'attachment_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'sequence', prismaKey: 'sequence' },
    {
      domainKey: 'categoryId',
      prismaKey: 'category_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'subCategoryId',
      prismaKey: 'subcategory_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
  ];

  toDomain(raw: PrismaBannerWithAttachment): Banner {
    const props = {} as BannerProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    props.attachmentUrl = raw.attachment?.url ?? null;

    return Banner.create(props, new UniqueEntityID(raw.id));
  }
}
