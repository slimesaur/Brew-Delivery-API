import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ProductProduct,
  ProductProductProps,
} from '@/domain/enterprise/entities';
import { ProductProduct as PrismaProductProduct, Prisma } from '@prisma/client';

import { FieldMapping, Mapper } from './mapper';

export class PrismaProductProductMapper extends Mapper<
  ProductProduct,
  PrismaProductProduct,
  Prisma.ProductProductUncheckedCreateInput
> {
  protected fieldMappings: FieldMapping[] = [
    {
      domainKey: 'companyId',
      prismaKey: 'company_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'productTemplateId',
      prismaKey: 'product_id',
      parserDomain: (value) => new UniqueEntityID(value),
    },
    {
      domainKey: 'price',
      prismaKey: 'price',
      parserDomain: (value) => new Amount({ amount: value, isInteger: true }),
    },
    {
      domainKey: 'metadata',
      prismaKey: 'meta',
      defaultDomain: {},
    },
    {
      domainKey: 'active',
      prismaKey: 'active',
      parserDomain: (value) => Boolean(value),
    },
    { domainKey: 'deletedAt', prismaKey: 'deleted_at' },
    { domainKey: 'createdAt', prismaKey: 'created_at' },
    { domainKey: 'updatedAt', prismaKey: 'updated_at' },
  ];

  toDomain(raw: PrismaProductProduct): ProductProduct {
    const props = {} as ProductProductProps;

    for (const field of this.fieldMappings) {
      props[field.domainKey] = this.parseField(raw, field);
    }

    return ProductProduct.create(props, new UniqueEntityID(raw.id));
  }
}
