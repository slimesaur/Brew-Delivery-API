import { ProductProduct as PrismaProductProduct, Prisma } from '@prisma/client';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ProductProduct } from '@/domain/enterprise/entities';
import { Amount } from '@/core/entities/amount';

export class PrismaProductProductMapper {
  static toDomain(raw: PrismaProductProduct): ProductProduct {
    return ProductProduct.create(
      {
        companyId: new UniqueEntityID(raw.company_id),
        productTemplateId: new UniqueEntityID(raw.product_id),
        price: new Amount({ amount: raw.price }),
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
      company_id: product.companyId.toString(),
      product_id: product.productTemplateId.toString(),
      price: product.price.integer,
      active: Boolean(product.active),
      deleted_at: product.deletedAt,
      created_at: product.createdAt,
      updated_at: product.updatedAt,
    };
  }
}
