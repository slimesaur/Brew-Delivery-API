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
} from '@prisma/client';

export class PrismaProductTemplateMapper {
  static toDomain(raw: PrismaProductTemplate): ProductTemplate {
    return ProductTemplate.create(
      {
        name: raw.name,
        sku: raw.sku,
        description: raw.description,
        sequence: raw.sequence,
        attachmentId: resolveValue(
          raw.attachment_id,
          null,
          (value) => new UniqueEntityID(value),
        ),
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
        standardPrice: new Amount({ amount: raw.standard_price }),
        metadata: raw.meta as ProductTemplateProps['metadata'],
        deletedAt: raw.deleted_at,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(
    producttemplate: ProductTemplate,
  ): Prisma.ProductTemplateUncheckedCreateInput {
    return {
      id: producttemplate.id.toString(),
      name: producttemplate.get('name'),
      sku: producttemplate.get('sku'),
      description: producttemplate.get('description'),
      sequence: producttemplate.get('sequence'),
      attachment_id: producttemplate.get('attachmentId')?.toString(),
      category_id: producttemplate.get('categoryId')?.toString(),
      subcategory_id: producttemplate.get('subCategoryId')?.toString(),
      standard_price: producttemplate.get('standardPrice').integer,
      meta: producttemplate.get('metadata'),
      deleted_at: producttemplate.get('deletedAt'),
      created_at: producttemplate.get('createdAt'),
      updated_at: producttemplate.get('updatedAt'),
    };
  }
}
