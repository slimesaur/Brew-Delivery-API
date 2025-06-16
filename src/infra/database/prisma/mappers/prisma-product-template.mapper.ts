import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ProductTemplate,
  ProductTemplateProps,
} from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import {
  ProductTemplate as PrismaProductTemplate,
  Prisma,
  Attachment,
} from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

interface RawProductTemplate extends PrismaProductTemplate {
  attachment?: Attachment | null;
}

export class PrismaProductTemplateMapper extends Mapper<
  ProductTemplate,
  RawProductTemplate,
  Prisma.ProductTemplateUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'sku', prismaKey: 'sku' },
    { domainKey: 'ean', prismaKey: 'ean' },
    { domainKey: 'description', prismaKey: 'description' },
    { domainKey: 'sequence', prismaKey: 'sequence' },
    {
      domainKey: 'attachmentId',
      prismaKey: 'attachment_id',
      defaultPrisma: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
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
    {
      domainKey: 'standardPrice',
      prismaKey: 'standard_price',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    { domainKey: 'metadata', prismaKey: 'meta' },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
  ];

  toDomain(raw: RawProductTemplate): ProductTemplate {
    const props = {} as ProductTemplateProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    // Campo que depende de join (attachment.url)
    props.attachmentUrl = raw.attachment?.url ?? undefined;

    return ProductTemplate.create(props, new UniqueEntityID(raw.id));
  }
}
