import { faker } from '@faker-js/faker';

import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import {
  ProductTemplate,
  ProductTemplateProps,
} from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { PrismaProductTemplateMapper } from '@/infra/database/prisma/mappers/prisma-product-template-mapper';
import { Amount } from '@/core/entities/amount';

export function makeProductTemplate(
  override: Partial<ProductTemplateProps> = {},
  id?: UniqueEntityID,
) {
  const productTemplate = ProductTemplate.create(
    {
      name: faker.person.firstName(),
      sku: faker.helpers.rangeToNumber({ min: 0, max: 100 }).toString(),
      description: faker.lorem.sentence(),
      metadata: {},
      sequence: faker.helpers.rangeToNumber({ min: 0, max: 100 }),
      attachmentId: new UniqueEntityID(),
      standardPrice: new Amount({
        amount: faker.helpers.rangeToNumber({ min: 0, max: 100 }),
      }),
      categoryId: new UniqueEntityID(),
      subCategoryId: new UniqueEntityID(),
      ...override,
    },
    id,
  );

  return productTemplate;
}

@Injectable()
export class ProductTemplateFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaProductTemplate(
    data: Partial<ProductTemplateProps> = {},
  ): Promise<ProductTemplate> {
    const productTemplate = makeProductTemplate(data);

    await this.prisma.productTemplate.create({
      data: PrismaProductTemplateMapper.toPrisma(productTemplate),
    });

    return productTemplate;
  }
}
