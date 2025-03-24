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

interface RawProductTemplate extends PrismaProductTemplate {
  attachment?: Attachment | null;
}

export class PrismaProductTemplateMapper {
  static toDomain(raw: RawProductTemplate): ProductTemplate {
    return ProductTemplate.create(
      {
        name: raw.name,
        sku: raw.sku,
        ean: raw.ean,
        description: raw.description,
        sequence: raw.sequence,
        attachmentId: resolveValue(
          raw.attachment_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
        attachmentUrl: raw.attachment?.url ?? undefined,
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
        standardPrice: new Amount({
          amount: raw.standard_price,
          isInteger: true,
        }),
        metadata: raw.meta as ProductTemplateProps['metadata'],
        deletedAt: raw.deleted_at,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(
    product: ProductTemplate,
  ): Prisma.ProductTemplateUncheckedCreateInput {
    return {
      id: product.id.toString(),
      name: product.get('name'),
      sku: product.get('sku'),
      ean: product.get('ean'),
      description: product.get('description'),
      sequence: product.get('sequence'),
      attachment_id: product.get('attachmentId')?.toString() || null,
      category_id: product.get('categoryId')?.toString() || null,
      subcategory_id: product.get('subCategoryId')?.toString() || null,
      standard_price: product.get('standardPrice').integer,
      meta: product.get('metadata'),
      deleted_at: product.get('deletedAt'),
      created_at: product.get('createdAt'),
      updated_at: product.get('updatedAt'),
    };
  }
}
