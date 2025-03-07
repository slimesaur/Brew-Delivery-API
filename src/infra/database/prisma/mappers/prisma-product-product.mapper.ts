import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ProductProduct } from '@/domain/enterprise/entities';
import { ProductProduct as PrismaProductProduct, Prisma } from '@prisma/client';

export class PrismaProductProductMapper {
  static toDomain(raw: PrismaProductProduct): ProductProduct {
    return ProductProduct.create(
      {
        companyId: new UniqueEntityID(raw.company_id),
        productTemplateId: new UniqueEntityID(raw.product_id),
        price: new Amount({ amount: raw.price, isInteger: true }),
        metadata: (raw.meta || {}) as Record<string, any>,
        active: Boolean(raw.active),
        deletedAt: raw.deleted_at,
        createdAt: raw.created_at,
        updatedAt: raw.updated_at,
      },
      new UniqueEntityID(raw.id),
    );
  }

  static toPrisma(
    product: ProductProduct,
  ): Prisma.ProductProductUncheckedCreateInput {
    return {
      id: product.id.toString(),
      company_id: product.get('companyId').toString(),
      product_id: product.get('productTemplateId').toString(),
      price: product.get('price').integer,
      active: Boolean(product.get('active')),
      deleted_at: product.get('deletedAt'),
      created_at: product.get('createdAt'),
      updated_at: product.get('updatedAt'),
    };
  }
}
