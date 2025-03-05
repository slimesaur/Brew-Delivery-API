import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { ProductDetails } from '@/domain/enterprise/entities';
import { Attachment, ProductProduct, ProductTemplate } from '@prisma/client';

interface RawProductDetails extends ProductTemplate {
  products?: ProductProduct | ProductProduct[];
  attachment: Attachment | null;
}

export class PrismaProductDetailMapper {
  static toDomain(raw: RawProductDetails): ProductDetails {
    const product = Array.isArray(raw?.products)
      ? raw?.products[0]
      : raw?.products;

    const templateMeta = (raw?.meta || {}) as Record<string, any>;
    const productMeta = (product?.meta || {}) as Record<string, any>;

    const metadata = { ...templateMeta, ...productMeta };

    return ProductDetails.create({
      id: new UniqueEntityID(product?.id || raw.id),
      companyId: new UniqueEntityID(product?.company_id || raw.id),
      productTemplateId: new UniqueEntityID(raw.id),
      price: new Amount({ amount: product?.price || 0, isInteger: true }),
      active: !!product?.active,
      name: raw!.name,
      sku: raw!.sku,
      description: raw!.description,
      sequence: raw!.sequence,
      attachmentId: raw!.attachment_id
        ? new UniqueEntityID(raw!.attachment_id)
        : null,
      attachmentUrl: raw!.attachment?.url,
      categoryId: raw!.category_id
        ? new UniqueEntityID(raw!.category_id)
        : null,
      standardPrice: new Amount({
        amount: raw!.standard_price || 0,
        isInteger: true,
      }),
      metadata: metadata,
      createdAt: product?.created_at || raw.created_at,
      updatedAt: product?.updated_at || raw.updated_at,
      deletedAt: raw!.deleted_at,
    });
  }
}
