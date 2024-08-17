import { faker } from '@faker-js/faker';

import { UniqueEntityID } from '@/core/entities/unique-entity-id';
import { Banner, BannerProps } from '@/domain/enterprise/entities';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/infra/database/prisma/prisma.service';
import { PrismaBannerMapper } from '@/infra/database/prisma/mappers/prisma-banner-mapper';

export function makeBanner(
  override: Partial<BannerProps> = {},
  id?: UniqueEntityID,
) {
  const banner = Banner.create(
    {
      name: faker.person.firstName(),
      createdAt: new Date(),
      updatedAt: new Date(),
      categoryId: new UniqueEntityID(),
      subCategoryId: new UniqueEntityID(),
      attachmentId: new UniqueEntityID(),
      sequence: faker.helpers.rangeToNumber({ min: 0, max: 100 }),
      ...override,
    },
    id,
  );

  return banner;
}

@Injectable()
export class BannerFactory {
  constructor(private prisma: PrismaService) {}

  async makePrismaBanner(data: Partial<BannerProps> = {}): Promise<Banner> {
    const banner = makeBanner(data);

    await this.prisma.banner.create({
      data: PrismaBannerMapper.toPrisma(banner),
    });

    return banner;
  }
}
