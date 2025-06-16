import { Amount } from '@/core/entities/amount';
import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ProductProduct,
  ProductProductProps,
} from '@/domain/enterprise/entities';
import { PrismaProductProductMapper } from '@/infra/database/prisma/mappers';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { faker } from '@faker-js/faker';
import { Injectable } from '@nestjs/common';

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
      metadata: override.metadata || {},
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
      data: new PrismaProductProductMapper().toPrisma(productProduct),
    });

    return productProduct;
  }
}
