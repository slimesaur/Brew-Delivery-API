import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ProductDetails,
  ProductDetailsProps,
} from '@/domain/enterprise/entities';
import { resolveValue } from '@/utils/resolve-value';
import { Attachment, ProductProduct, ProductTemplate } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

interface RawProductDetails extends ProductTemplate {
  products?: ProductProduct | ProductProduct[];
  attachment: Attachment | null;
}

export class PrismaProductDetailMapper extends Mapper<
  ProductDetails,
  RawProductDetails,
  never
> {
  protected fieldMappings: FieldMapping[] = [
    { domainKey: 'name', prismaKey: 'name' },
    { domainKey: 'sku', prismaKey: 'sku' },
    { domainKey: 'description', prismaKey: 'description' },
    { domainKey: 'sequence', prismaKey: 'sequence' },
    {
      domainKey: 'attachmentId',
      prismaKey: 'attachment_id',
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'categoryId',
      prismaKey: 'category_id',
      defaultDomain: null,
      parserDomain: (value) =>
        resolveValue(value, null, (v) => new UniqueEntityID(v)),
    },
    {
      domainKey: 'standardPrice',
      prismaKey: 'standard_price',
      parserDomain: (value) =>
        new Amount({ amount: value || 0, isInteger: true }),
    },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
  ];

  toDomain(raw: RawProductDetails): ProductDetails {
    const props = {} as ProductDetailsProps;

    for (const field of this.fieldMappings) {
      if (field.domainKey !== 'attachmentUrl') {
        props[field.domainKey] = this.parseField(raw, field);
      }
    }

    const product = Array.isArray(raw?.products)
      ? raw.products[0]
      : raw.products;

    const templateMeta = (raw?.meta || {}) as Record<string, any>;
    const productMeta = (product?.meta || {}) as Record<string, any>;

    const mergedMeta = { ...templateMeta, ...productMeta };

    props.id = new UniqueEntityID(product?.id || raw.id);
    props.companyId = new UniqueEntityID(product?.company_id || raw.id);
    props.productTemplateId = new UniqueEntityID(raw.id);
    props.price = new Amount({ amount: product?.price || 0, isInteger: true });
    props.active = !!product?.active;
    props.metadata = mergedMeta;
    props.attachmentUrl = raw.attachment?.url;
    props.createdAt = product?.created_at || raw.created_at;
    props.updatedAt = product?.updated_at || raw.updated_at;

    return ProductDetails.create(props);
  }
}
