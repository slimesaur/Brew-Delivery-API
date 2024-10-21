import { faker } from '@faker-js/faker';

import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ProductProduct,
  ProductProductProps,
} from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { PrismaProductProductMapper } from '@/infra/database/prisma/mappers/prisma-product-product-mapper';
import { Amount } from '@/core/entities/amount';

export function makeProductProduct(
  override: Partial<ProductProductProps> = {},
  id?: UniqueEntityID,
) {
  const productProduct = ProductProduct.create(
    {
      price: new Amount({
        amount: faker.helpers.rangeToNumber({ min: 0, max: 100 }),
      }),
      active: true,
      companyId: new UniqueEntityID(),
      productTemplateId: new UniqueEntityID(),
      ...override,
    },
    id,
  );

  return productProduct;
}

@Injectable()
export class ProductProductFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaProductProduct(
    data: Partial<ProductProductProps> = {},
  ): Promise<ProductProduct> {
    const productProduct = makeProductProduct(data);

    await this.prisma.productProduct.create({
      data: PrismaProductProductMapper.toPrisma(productProduct),
    });

    return productProduct;
  }
}
