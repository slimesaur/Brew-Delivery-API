import {
  ProductTemplate as PrismaProductTemplate,
  Prisma,
} from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ProductTemplate,
  ProductTemplateProps,
} from '@/domain/enterprise/entities';
import { Amount } from '@/core/entities/amount';

export class PrismaProductTemplateMapper {
  static toDomain(raw: PrismaProductTemplate): ProductTemplate {
    return ProductTemplate.create(
      {
        name: raw.name,
        sku: raw.sku,
        description: raw.description,
        sequence: raw.sequence,
        attachmentId: raw.attachment_id
          ? new UniqueEntityID(raw.attachment_id)
          : null,
        categoryId: raw.category_id
          ? new UniqueEntityID(raw.category_id)
          : null,
        subCategoryId: raw.subcategory_id
          ? new UniqueEntityID(raw.subcategory_id)
          : null,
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
      name: producttemplate.name,
      sku: producttemplate.sku,
      description: producttemplate.description,
      sequence: producttemplate.sequence,
      attachment_id: producttemplate.attachmentId?.toString(),
      category_id: producttemplate.categoryId?.toString(),
      subcategory_id: producttemplate.subCategoryId?.toString(),
      standard_price: producttemplate.standardPrice.integer,
      meta: producttemplate.metadata,
      deleted_at: producttemplate.deletedAt,
      created_at: producttemplate.createdAt,
      updated_at: producttemplate.updatedAt,
    };
  }
}
